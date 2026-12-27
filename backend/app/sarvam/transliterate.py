"""Sarvam Transliterate: show the caller's words in Latin letters."""
from .client import post

_cache: dict[tuple[str, str], str] = {}


async def romanize(text: str, source: str) -> str:
    key = (source, text)
    if key not in _cache:
        body = await post(
            "/transliterate",
            json={
                "input": text,
                "source_language_code": source,
                "target_language_code": "en-IN",
            },
        )
        if len(_cache) >= 500:
            _cache.clear()
        _cache[key] = body["transliterated_text"]
    return _cache[key]
