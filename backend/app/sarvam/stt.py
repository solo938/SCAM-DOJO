"""Saaras: speech to code-mixed text."""
from ..config import STT_MODEL
from ..dojo.engine import languages
from .client import post

EXTENSIONS = {
    "audio/webm": "webm",
    "audio/mp4": "mp4",
    "audio/ogg": "ogg",
    "audio/wav": "wav",
    "audio/mpeg": "mp3",
}


async def transcribe(audio: bytes, content_type: str | None, language: str) -> str:
    # Browsers send "audio/webm;codecs=opus"; keep only the base type.
    base = (content_type or "audio/webm").split(";")[0].strip().lower()
    name = f"reply.{EXTENSIONS.get(base, 'webm')}"
    body = await post(
        "/speech-to-text",
        files={"file": (name, audio, base)},
        data={"model": STT_MODEL, "mode": "codemix", "language_code": languages()[language]["code"]},
    )
    return (body.get("transcript") or "").strip()
