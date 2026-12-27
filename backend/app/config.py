"""Keys, model IDs and limits. Everything tunable lives here."""
import os
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / ".env")

API_BASE = "https://api.sarvam.ai"

STT_MODEL = "saaras:v4"
CALLER_MODEL = "sarvam-105b-conversations"  # served on /v1 only
COACH_MODEL = "sarvam-105b"
DECISION_MODEL = "sarvam-prism"
TRANSLATE_MODEL = "mayura:v1"

MAX_AUDIO_BYTES = 3 * 1024 * 1024
MAX_CALLER_CHARS = 280
SESSION_TTL_SECONDS = 30 * 60
MAX_SESSIONS = 500
# Per client IP, per minute. Protects your credits.
RATE_LIMIT_PER_MINUTE = 30
# Across all clients, per day. A second guard for a public demo link.
DAILY_CALL_LIMIT = int(os.getenv("DAILY_CALL_LIMIT", "100"))


def api_key() -> str:
    return os.getenv("SARVAM_API_KEY", "").strip()
