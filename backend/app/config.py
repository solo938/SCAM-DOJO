"""Keys, model IDs and limits. Everything tunable lives here."""
import os
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / ".env")

API_BASE = "https://api.sarvam.ai"
VOICE_APPS_BASE = "https://apps.sarvam.ai/api"

STT_MODEL = "saaras:v4"
CALLER_MODEL = "sarvam-105b-conversations"  # served on /v1 only
COACH_MODEL = "sarvam-105b"
DECISION_MODEL = "sarvam-prism"
TRANSLATE_MODEL = "mayura:v1"

MAX_AUDIO_BYTES = 3 * 1024 * 1024
MAX_CALLER_CHARS = 280
MAX_DOCUMENT_BYTES = 8 * 1024 * 1024
SESSION_TTL_SECONDS = 30 * 60
MAX_SESSIONS = 500
# Per client IP, per minute. Protects your credits.
RATE_LIMIT_PER_MINUTE = 30
# Across all clients, per day. A second guard for a public demo link.
DAILY_CALL_LIMIT = int(os.getenv("DAILY_CALL_LIMIT", "100"))

# --- Sarvam Voice Agents (Samvaad) instant outbound telephony -----------------
# All of these are read from environment variables only; never from the browser.
VOICE_ORG_ID = os.getenv("SARVAM_ORG_ID", "").strip()
VOICE_WORKSPACE_ID = os.getenv("SARVAM_WORKSPACE_ID", "").strip()
VOICE_APP_ID = os.getenv("SARVAM_AGENT_APP_ID", "").strip()
VOICE_APP_VERSION = int(os.getenv("SARVAM_AGENT_APP_VERSION", "1"))
VOICE_CONNECTION_ID = os.getenv("SARVAM_CONNECTION_ID", "").strip()
VOICE_AGENT_PHONE = os.getenv("SARVAM_AGENT_PHONE_NUMBER", "").strip()
VOICE_WEBHOOK_SECRET = os.getenv("SARVAM_WEBHOOK_SECRET", "").strip()
VOICE_API_KEY = os.getenv("SARVAM_VOICE_API_KEY", "").strip()

# Safety caps for real phone calls.
MAX_REAL_CALL_SECONDS = int(os.getenv("MAX_REAL_CALL_SECONDS", "300"))
MAX_CALLS_PER_NUMBER_PER_DAY = int(os.getenv("MAX_CALLS_PER_NUMBER_PER_DAY", "3"))
MAX_CALLS_PER_NUMBER_PER_HOUR = int(os.getenv("MAX_CALLS_PER_NUMBER_PER_HOUR", "2"))
CALL_COOLDOWN_SECONDS = int(os.getenv("CALL_COOLDOWN_SECONDS", "300"))
MAX_CALLS_PER_IP_PER_DAY = int(os.getenv("MAX_CALLS_PER_IP_PER_DAY", "10"))
VOICE_CALL_TTL_SECONDS = 60 * 60 * 6


def api_key() -> str:
    return os.getenv("SARVAM_API_KEY", "").strip()


def voice_api_key() -> str:
    return VOICE_API_KEY or api_key()


def voice_config_missing() -> list[str]:
    """Exact dashboard values required before a real phone call can be placed."""
    missing = []
    if not voice_api_key():
        missing.append("SARVAM_API_KEY")
    for name, value in (
        ("SARVAM_ORG_ID", VOICE_ORG_ID),
        ("SARVAM_WORKSPACE_ID", VOICE_WORKSPACE_ID),
        ("SARVAM_AGENT_APP_ID", VOICE_APP_ID),
        ("SARVAM_CONNECTION_ID", VOICE_CONNECTION_ID),
        ("SARVAM_AGENT_PHONE_NUMBER", VOICE_AGENT_PHONE),
    ):
        if not value:
            missing.append(name)
    return missing


def public_base_url() -> str:
    return os.getenv("PUBLIC_BASE_URL", "").strip().rstrip("/")
