"""Mayura: English coaching into the user's language."""
from ..config import TRANSLATE_MODEL
from .client import post

LIMIT = 1000  # mayura:v1 per-request character limit


def chunks(text: str, limit: int = LIMIT) -> list[str]:
    parts: list[str] = []
    while len(text) > limit:
        cut = max(text.rfind(". ", 0, limit), text.rfind("\n", 0, limit))
        cut = cut + 1 if cut > 0 else limit
        parts.append(text[:cut].strip())
        text = text[cut:].strip()
    if text:
        parts.append(text)
    return parts


async def translate(text: str, target: str, mode: str = "modern-colloquial") -> str:
    if target == "en-IN" or not text:
        return text
    out = []
    for part in chunks(text):
        body = await post(
            "/translate",
            json={
                "input": part,
                "source_language_code": "en-IN",
                "target_language_code": target,
                "model": TRANSLATE_MODEL,
                "mode": mode,
            },
        )
        out.append(body["translated_text"])
    return " ".join(out)
