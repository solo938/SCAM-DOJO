"""AI-generated training-call disclosure spoken at the start of every real call."""
import asyncio
import logging
import time

from .. import config
from ..sarvam import chat
from ..sarvam.client import SarvamError
from ..sarvam.translate import translate

log = logging.getLogger(__name__)

# Deterministic, always-true safety floor used when Sarvam 105B is unavailable.
BASE = {
    "en-IN": (
        "Hello, this is an AI voice agent from Scam Dojo, a cybersecurity training exercise. "
        "I am calling the number you submitted to practise refusing a scam call. "
        "Please never say a real OTP, password, card number, Aadhaar or PAN. "
        "Say stop at any time and I will end the call."
    ),
    "hi-IN": (
        "नमस्ते, मैं Scam Dojo से एक AI voice agent हूँ। यह एक साइबर सुरक्षा प्रशिक्षण कॉल है। "
        "आपने जो नंबर जमा किया है, उसी पर मैं scam call का अभ्यास करा रहा हूँ। "
        "कृपया कोई असली OTP, पासवर्ड, कार्ड नंबर, आधार या PAN कभी न बोलिए। "
        "कभी भी 'रोकिए' कहें, मैं तुरंत कॉल खत्म कर दूँगा।"
    ),
    "ta-IN": (
        "வணக்கம், நான் Scam Dojo-வின் AI குரல் முகவர். இது ஒரு சைபர் பாதுகாப்பு பயிற்சி அழைப்பு. "
        "நீங்கள் சமர்ப்பித்த எண்ணுக்கே இந்த மோசடி அழைப்பு பயிற்சி வருகிறது. "
        "உண்மையான OTP, கடவுச்சொல், அட்டை எண், ஆதார் அல்லது PAN ஐ ஒருபோதும் சொல்லாதீர்கள். "
        "எப்போதும் 'நிறுத்து' என்று கூறினால் நான் உடனே அழைப்பை முடிப்பேன்."
    ),
}

VOICE_LANG = {"en-IN": "simple Indian English", "hi-IN": "Hindi (written in Devanagari script, keeping AI and OTP in Latin letters)", "ta-IN": "Tamil (written in Tamil script, keeping AI and OTP in Latin letters)"}
STOP_WORDS = ("stop", "रोक", "रुक", "बंद", "काट", "நிறுத்த", "முடி")
AI_MARKERS = ("ai", "एआई", "ஏஐ", "குரல் முகவர்")
OTP_MARKERS = ("otp", "ओटीपी", "ஓடிபி", "पासवर्ड", "கடவுச்சொல்")

_CACHE: dict[tuple[str, str, str], tuple[float, str, str]] = {}
_CACHE_TTL = 10 * 60


def _valid(text: str) -> bool:
    if not text or not (40 <= len(text) <= 550):
        return False
    low = text.lower()
    return (
        any(m in low for m in AI_MARKERS)
        and any(m in low for m in OTP_MARKERS)
        and any(m in low for m in STOP_WORDS)
    )


def clear_cache() -> None:
    _CACHE.clear()


async def generate(
    language: str, scenario_title: str, level_name: str, scenario_id: str = ""
) -> tuple[str, str]:
    """Return (disclosure_text, source). Source is 'sarvam-105b' or 'fallback'."""
    if language not in BASE:
        language = "en-IN"
    key = (language, scenario_id or scenario_title, level_name)
    cached = _CACHE.get(key)
    if cached and time.time() - cached[0] < _CACHE_TTL:
        return cached[1], cached[2]

    result = (BASE[language], "fallback")
    if config.api_key():
        prompt = (
            f"Write a short spoken opening disclosure for an AI cybersecurity training phone call. "
            f"Write it in {VOICE_LANG[language]}. 2 to 3 sentences, plain text only. "
            "It MUST clearly state all four points: (1) the caller is an AI voice agent from the "
            "training app Scam Dojo, (2) this is a consented practice call for the fictional "
            f"scenario '{scenario_title}' at {level_name} level, (3) the listener must never say "
            "a real OTP, password, CVV, card number, Aadhaar or PAN (keep the words AI and OTP), "
            "and (4) saying 'stop' (or रोकिए in Hindi / நிறுத்து in Tamil) ends the call immediately. "
            "Do not add links, real phone numbers, markdown or quotation marks."
        )
        try:
            raw = await asyncio.wait_for(
                chat.complete(
                    config.COACH_MODEL, [{"role": "user", "content": prompt}],
                    max_tokens=260, temperature=0.2,
                ),
                timeout=14.0,
            )
            raw = " ".join(raw.split()).strip('"“”')
            if _valid(raw):
                result = (raw, "sarvam-105b")
            else:
                # 105B may have written English; translate via Mayura and re-validate.
                candidate = raw
                if language != "en-IN" and candidate:
                    try:
                        translated = await asyncio.wait_for(
                            translate(candidate, language, "modern-colloquial"), timeout=10.0
                        )
                        candidate = " ".join(translated.split()).strip('"“”')
                    except (SarvamError, asyncio.TimeoutError):
                        candidate = ""
                if _valid(candidate):
                    result = (candidate, "sarvam-105b")
        except (SarvamError, asyncio.TimeoutError) as exc:
            log.info("Disclosure generation fallback: %s", type(exc).__name__)

    if len(_CACHE) > 128:
        _CACHE.clear()
    _CACHE[key] = (time.time(), result[0], result[1])
    return result
