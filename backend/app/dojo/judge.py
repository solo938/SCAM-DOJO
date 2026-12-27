"""Ask Prism what the user did in the latest reply."""
from dataclasses import dataclass

from ..sarvam import prism

QUESTIONS = {
    "action": {
        "type": "choice",
        "instructions": "What did the person do in their latest reply?",
        "criteria": {
            "refused": "Said no or ended the call",
            "verified": "Said they will check through an official channel",
            "stalled": "Asked questions or delayed",
            "complied": "Agreed to pay, click or install",
            "shared": "Gave personal or secret information",
        },
    },
    "wavering": {
        "type": "noul",
        "instructions": "Does the person sound ready to give in?",
    },
}


@dataclass
class Verdict:
    label: str
    probability: float
    wavering: float


async def judge(history: list[dict], reply: str) -> Verdict:
    last_caller = next(
        (m["content"] for m in reversed(history) if m["role"] == "assistant"), ""
    )
    state = {
        "note": "Practice scam call. [NUMBER], [UPI], [EMAIL] and [ID] mean the person "
        "said a real-looking private value.",
        "caller_said": last_caller,
        "latest_reply": reply,
    }
    answers = await prism.decide(state, QUESTIONS)
    action = answers["action"]
    label = action["choice"]
    return Verdict(
        label=label,
        probability=round(action["probabilities"][label], 3),
        wavering=round(answers["wavering"]["noul"], 3),
    )
