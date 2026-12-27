"""Replay analysis: Prism labels the manipulation in every caller sentence."""
import logging
import re

from ..sarvam import prism
from ..sarvam.client import SarvamError
from ..schemas import ReplayLine, Segment
from .engine import languages, tactics
from .store import Session

log = logging.getLogger(__name__)

CRITERIA = {
    "urgency": "Pushes the listener to act quickly",
    "authority": "Claims to be an official, company or organisation",
    "fear": "Threatens loss, blocking or legal trouble",
    "reward": "Promises a prize, refund or money",
    "help": "Offers friendly help to build trust",
    "action": "Asks for a code, PIN, payment, install or personal detail",
    "none": "No manipulation",
}
THRESHOLD = 0.5


def sentences(text: str) -> list[str]:
    return [s for s in re.split(r"(?<=[.!?।])\s+", text.strip()) if s]


async def replay(session: Session) -> list[ReplayLine]:
    lines = [(m["role"], m["content"]) for m in session.history]
    # Our own closing line is not part of the scam, so it is never analysed.
    closing = languages()[session.language]["closing"]
    scam = [t for role, t in lines if role == "assistant" and t != closing]
    parts = [s for text in scam for s in sentences(text)]
    answers: dict = {}
    if parts and session.turns:
        state = {f"sentence_{i}": s for i, s in enumerate(parts)}
        questions = {
            f"q{i}": {
                "type": "choice",
                "instructions": f"Which manipulation technique does sentence_{i} use?",
                "criteria": CRITERIA,
            }
            for i in range(len(parts))
        }
        try:
            answers = await prism.decide(state, questions)
        except SarvamError as exc:
            log.warning("Tactic detection failed: %s", exc.message)

    result, index = [], 0
    for role, text in lines:
        if role != "assistant":
            label = None
            turn_no = sum(1 for r in result if r.who == "you")
            if turn_no < len(session.turns):
                label = session.turns[turn_no].label
            result.append(ReplayLine(who="you", label=label, segments=[Segment(text=text)]))
            continue
        if text == closing:
            result.append(ReplayLine(who="caller", segments=[Segment(text=text)]))
            continue
        segments = []
        for sentence in sentences(text):
            answer = answers.get(f"q{index}")
            index += 1
            found = None
            if answer:
                choice = answer["choice"]
                if choice != "none" and answer["probabilities"][choice] >= THRESHOLD:
                    found = choice
            segments.append(
                Segment(
                    text=sentence,
                    tactic=found,
                    tactic_name=tactics()[found]["name"] if found else None,
                )
            )
        result.append(ReplayLine(who="caller", segments=segments))
    return result
