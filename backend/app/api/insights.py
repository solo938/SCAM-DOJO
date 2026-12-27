"""Extras tied to a session, so they cannot be used as open Sarvam proxies."""
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from ..config import MAX_AUDIO_BYTES
from ..dojo import reasoning
from ..dojo.coach import localise
from ..dojo.engine import languages
from ..dojo.redact import redact
from ..dojo.store import Session, store
from ..sarvam import stt, transliterate
from ..schemas import ReasonResponse, RomanizeRequest, RomanizeResponse
from .limits import rate_limit

router = APIRouter(dependencies=[Depends(rate_limit)])


def _session(session_id: str) -> Session:
    session = store.get(session_id)
    if not session:
        raise HTTPException(404, "This call has expired. Start a new one.")
    return session


@router.post("/sessions/{session_id}/romanize", response_model=RomanizeResponse)
async def romanize(session_id: str, body: RomanizeRequest) -> RomanizeResponse:
    """Line 0 is the opening; each later number is the next caller line."""
    session = _session(session_id)
    lines = [m["content"] for m in session.history if m["role"] == "assistant"]
    if body.line >= len(lines):
        raise HTTPException(404, "No such line.")
    code = languages()[session.language]["code"]
    if code == "en-IN":
        return RomanizeResponse(text=lines[body.line])
    return RomanizeResponse(text=await transliterate.romanize(lines[body.line], code))


@router.post("/sessions/{session_id}/reason", response_model=ReasonResponse)
async def explain(
    session_id: str,
    text: str = Form(default="", max_length=600),
    audio: UploadFile | None = File(default=None),
) -> ReasonResponse:
    session = _session(session_id)
    if not session.ended:
        raise HTTPException(409, "Finish the call first.")
    if session.reasons >= 3:
        raise HTTPException(429, "You have explained this call three times already.")
    if audio is not None:
        data = await audio.read(MAX_AUDIO_BYTES + 1)
        if len(data) > MAX_AUDIO_BYTES:
            raise HTTPException(413, "The recording is too long.")
        text = await stt.transcribe(data, audio.content_type, session.language)
    safe = redact(text.strip())[:600]
    if not safe:
        raise HTTPException(400, "Tell us your reason first.")
    session.reasons += 1
    score, feedback = await reasoning.evaluate(safe)
    return ReasonResponse(
        reason=safe, score=score, feedback=await localise(feedback, session.language)
    )
