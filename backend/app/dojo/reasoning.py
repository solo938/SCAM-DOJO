"""Explain your decision: judge the learner's reasoning, not only the reply."""
from ..sarvam import prism

QUESTIONS = {
    "depth": {
        "type": "score",
        "instructions": "How sound is this reason for trusting or rejecting a phone request?",
        "criteria": [
            "No real reason",
            "A vague feeling",
            "Names one concrete warning sign",
            "Names a warning sign and a safe way to check",
        ],
    },
    "sign": {"type": "noul", "instructions": "Does it name a specific warning sign?"},
    "check": {
        "type": "noul",
        "instructions": "Does it mention checking through an official or independent channel?",
    },
}


async def evaluate(reason: str) -> tuple[int, str]:
    answers = await prism.decide({"learner_reason": reason}, QUESTIONS)
    score = round(answers["depth"]["score"] / 3 * 100)
    tips = []
    if answers["sign"]["noul"] < 0.5:
        tips.append("Name the exact warning sign, such as a deadline or a request for a code.")
    if answers["check"]["noul"] < 0.5:
        tips.append("Say how you would check: call back on a number you already trust.")
    feedback = " ".join(tips) or "Strong reasoning: you named the sign and a safe way to check."
    return score, feedback
