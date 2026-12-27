"""Sarvam Prism decisions."""
from ..config import DECISION_MODEL
from .client import post


async def decide(state, questions: dict) -> dict:
    body = await post(
        "/v2/systemone",
        json={"model": DECISION_MODEL, "state": state, "questions": questions},
    )
    return body["answers"]
