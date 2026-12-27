"""Start a call, take a turn, end the call."""
import asyncio

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile

from ..config import MAX_AUDIO_BYTES
from ..dojo import caller, coach, detector, engine, judge, scoring
from ..dojo.levels import LEVELS
from ..dojo.redact import redact
from ..dojo.skills import skills
from ..dojo.store import Turn, store
from ..sarvam import stt, tts
from ..schemas import Scorecard, StartRequest, StartResponse, TurnResponse
from .limits import count_new_call, rate_limit

router = APIRouter()


@router.post("/sessions", response_model=StartResponse, dependencies=[Depends(rate_limit)])
async def start(body: StartRequest) -> StartResponse:
    scenario = engine.scenarios().get(body.scenario)
    language = engine.languages().get(body.language)
    if not scenario or not language:
        raise HTTPException(404, "Unknown scenario or language.")
    count_new_call()

    opening = scenario["opening"][body.language]
    warning = language["warning"]
    audio, warning_audio = await asyncio.gather(
        tts.speak(opening, body.language, cache=True),
        tts.speak(warning, body.language, cache=True),
    )
    session = store.create(body.scenario, body.language, scenario["tactics"][0], body.level)
    session.history.append({"role": "assistant", "content": opening})
    return StartResponse(
        session_id=session.id,
        caller_text=opening,
        audio=audio,
        warning_text=warning,
        warning_audio=warning_audio,
        max_turns=LEVELS[body.level].max_turns,
    )


@router.post(
    "/sessions/{session_id}/turns",
    response_model=TurnResponse,
    dependencies=[Depends(rate_limit)],
)
async def take_turn(session_id: str, audio: UploadFile = File(...)) -> TurnResponse:
    session = store.get(session_id)
    if not session:
        raise HTTPException(404, "This call has expired. Start a new one.")
    data = await audio.read(MAX_AUDIO_BYTES + 1)
    if not data:
        raise HTTPException(400, "The recording is empty.")
    if len(data) > MAX_AUDIO_BYTES:
        raise HTTPException(413, "The recording is too long. Keep it under 30 seconds.")

    async with session.lock:
        if session.ended:
            raise HTTPException(409, "This call has already ended.")
        transcript = await stt.transcribe(data, audio.content_type, session.language)
        if not transcript:
            raise HTTPException(422, "I could not hear you. Hold the button and try again.")
        safe = redact(transcript)

        verdict = await judge.judge(session.history, safe)
        turn_number = len(session.turns) + 1
        tactic_used = session.tactic
        next_tactic, ended = engine.advance(
            session.scenario,
            turn_number,
            verdict.label,
            verdict.wavering,
            session.level,
            (*[t.tactic for t in session.turns], tactic_used),
        )
        line = await caller.next_line(session, safe, next_tactic, ended)
        speech = await tts.speak(line, session.language, cache=ended)

        # Save only after every step worked, so a failed turn can be retried.
        session.turns.append(
            Turn(turn_number, tactic_used, safe, verdict.label,
                 verdict.probability, verdict.wavering)
        )
        session.history += [
            {"role": "user", "content": safe},
            {"role": "assistant", "content": line},
        ]
        session.tactic = next_tactic
        session.ended = ended

    return TurnResponse(
        transcript=safe,
        label=verdict.label,
        probability=verdict.probability,
        wavering=verdict.wavering,
        caller_text=line,
        audio=speech,
        turn=turn_number,
        ended=ended,
    )


@router.post(
    "/sessions/{session_id}/end",
    response_model=Scorecard,
    dependencies=[Depends(rate_limit)],
)
async def end(session_id: str) -> Scorecard:
    session = store.get(session_id)
    if not session:
        raise HTTPException(404, "This call has expired. Start a new one.")
    async with session.lock:
        session.ended = True
        if session.scorecard is None:
            score = scoring.score(session.turns)
            mistakes = coach.mistakes(session)
            advice, translated, replay = await asyncio.gather(
                coach.advice(session, score),
                coach.translate_mistakes(mistakes, session.language),
                detector.replay(session),
            )
            session.scorecard = Scorecard(
                score=score,
                verdict=scoring.verdict(score, len(session.turns)),
                advice=advice,
                mistakes=translated,
                skills=skills(session.turns),
                replay=replay,
                turns=len(session.turns),
            )
    return session.scorecard
