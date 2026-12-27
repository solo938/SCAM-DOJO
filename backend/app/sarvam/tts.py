"""Bulbul: text to speech, with a small cache for fixed lines."""
from ..dojo.engine import languages
from .client import SarvamError, post

_cache: dict[tuple[str, str], str] = {}


async def speak(text: str, language: str, cache: bool = False) -> str:
    """Return base64 WAV audio. Cache only fixed, repeated lines."""
    key = (language, text)
    if key in _cache:
        return _cache[key]
    voice = languages()[language]
    body = await post(
        "/text-to-speech",
        json={
            "text": text,
            "language_code": voice["code"],
            "model": voice["tts_model"],
            "speaker": voice["speaker"],
            "speech_sample_rate": 16000,
            "enable_preprocessing": True,
        },
    )
    audios = body.get("audios") or []
    if not audios:
        raise SarvamError("Sarvam returned no audio.")
    if cache and len(_cache) < 200:
        _cache[key] = audios[0]
    return audios[0]
