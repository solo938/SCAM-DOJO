"""Sarvam Voice Agents (Samvaad) REST API — verified endpoints only.

Instant Outbound:
  POST https://apps.sarvam.ai/api/outbounds/v1/orgs/{org_id}/workspaces/{workspace_id}/outbounds
Analytics (agent scoped):
  GET https://apps.sarvam.ai/api/analytics/v1/{org_id}/{workspace_id}/{app_id}/attempts
  GET https://apps.sarvam.ai/api/analytics/v1/{org_id}/{workspace_id}/{app_id}/interactions
  GET https://apps.sarvam.ai/api/analytics/v1/{org_id}/{workspace_id}/{app_id}/transcripts/{interaction_id}

Auth: X-API-Key header (workspace API key from Settings -> API Key).
Docs: https://docs.sarvam.ai/api-reference/conversations
"""
import hashlib
import hmac
import json
import logging
import re
import time
from datetime import datetime, timedelta, timezone
from urllib.parse import quote

import httpx

from .. import config
from .client import SarvamError

log = logging.getLogger(__name__)
LANGUAGE_NAMES = {"en-IN": "English", "hi-IN": "Hindi", "ta-IN": "Tamil"}
INTERACTION_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]{0,80}/[A-Za-z0-9_-]{1,120}$")
WEBHOOK_MAX_SKEW_SECONDS = 300


def _client() -> httpx.AsyncClient:
    return httpx.AsyncClient(base_url=config.VOICE_APPS_BASE, timeout=20.0)


async def _request(method: str, path: str, **kwargs) -> dict:
    key = config.voice_api_key()
    if not key:
        raise SarvamError("SARVAM_API_KEY is not set. Add it to the .env file.", 503)
    timeout = kwargs.pop("timeout", 20.0)
    try:
        async with _client() as client:
            response = await client.request(
                method, path, headers={"X-API-Key": key}, timeout=timeout, **kwargs
            )
    except httpx.HTTPError as exc:
        raise SarvamError(f"Could not reach Sarvam Voice Agents ({type(exc).__name__}).") from exc

    if response.status_code < 400:
        try:
            return response.json()
        except ValueError as exc:
            raise SarvamError("Sarvam Voice Agents returned invalid JSON.") from exc

    body = response.text[:400]
    detail = body
    try:
        parsed = response.json()
        detail = parsed.get("detail") or parsed.get("message") or body
        if isinstance(detail, list):
            detail = json.dumps(detail)[:300]
    except ValueError:
        pass
    status = 402 if response.status_code == 402 else (502 if response.status_code >= 500 else response.status_code)
    raise SarvamError(f"Sarvam Voice Agents ({response.status_code}): {detail}", status)


def webhook_url() -> str | None:
    base = config.public_base_url()
    return f"{base}/api/voice/webhook" if base else None


async def create_outbound(
    *,
    user_phone_number: str,
    scenario_id: str,
    difficulty: str,
    language: str = "en-IN",
    disclosure: str,
    call_tag: str,
    scenario_title: str = "",
    persona: str = "",
    opening_line: str = "",
    difficulty_style: str = "",
    call_language: str | None = None,
) -> str:
    """Place one immediate outbound call. Returns Sarvam's attempt_id.

    Custom variables deliberately use `call_language` rather than `language_name`:
    `language_name` is a read-only built-in Sarvam variable.
    """
    missing = config.voice_config_missing()
    if missing:
        raise SarvamError(
            "Live phone calls are not configured yet. Missing: " + ", ".join(missing), 503
        )
    path = (
        f"/outbounds/v1/orgs/{quote(config.VOICE_ORG_ID, safe='')}"
        f"/workspaces/{quote(config.VOICE_WORKSPACE_ID, safe='')}/outbounds"
    )
    lang_name = LANGUAGE_NAMES.get(language, "English")
    resolved_call_lang = call_language or language
    body = {
        "app_config": {
            "app_id": config.VOICE_APP_ID,
            "app_version": int(config.VOICE_APP_VERSION),
            "connection_config": {
                "connection_id": config.VOICE_CONNECTION_ID,
                "agent_phone_number": config.VOICE_AGENT_PHONE,
            },
            "agent_variables": {
                "scenario_id": scenario_id,
                "scenario_title": scenario_title or scenario_id,
                "persona": persona or scenario_title or scenario_id,
                "opening_line": opening_line,
                "difficulty": difficulty,
                "difficulty_style": difficulty_style,
                "call_language": resolved_call_lang,
                "call_tag": call_tag,
                "safety_disclosure": disclosure,
            },
            "app_overrides": {
                # The AI identity disclosure is the very first thing spoken.
                "initial_bot_message": disclosure,
                "initial_language_name": lang_name,
            },
        },
        "user_config": {"user_phone_number": user_phone_number},
    }
    url = webhook_url()
    if url:
        # Instant-outbound inline webhooks accept only `url` and `metadata`.
        body["webhook_config"] = {"url": url, "metadata": {"call_tag": call_tag}}
    data = await _request("POST", path, json=body)
    attempt_id = data.get("attempt_id")
    if not attempt_id:
        raise SarvamError("Sarvam Voice Agents did not return an attempt_id.")
    return str(attempt_id)


def _window() -> tuple[str, str]:
    now = datetime.now(timezone.utc)
    start = (now - timedelta(hours=6)).strftime("%Y-%m-%dT%H:%M:%S+00:00")
    end = (now + timedelta(minutes=10)).strftime("%Y-%m-%dT%H:%M:%S+00:00")
    return start, end


def _analytics_base() -> str:
    return (
        f"/analytics/v1/{quote(config.VOICE_ORG_ID, safe='')}"
        f"/{quote(config.VOICE_WORKSPACE_ID, safe='')}"
        f"/{quote(config.VOICE_APP_ID, safe='')}"
    )


def _clean_attempt(item: dict) -> dict:
    # Never let unmasked `user_contact` escape into logs, memory or responses.
    return {k: v for k, v in item.items() if k not in ("user_contact",)}


async def get_attempt(attempt_id: str) -> dict | None:
    """Look up one dial attempt via the Analytics API (cached 60s by Sarvam)."""
    if not attempt_id:
        return None
    start, end = _window()
    conditions = [{"field": "attempt_id", "operator": "equals", "value": str(attempt_id)}]
    data = await _request(
        "GET",
        f"{_analytics_base()}/attempts",
        params={
            "start_datetime": start,
            "end_datetime": end,
            "filter_conditions": json.dumps(conditions),
            "limit": 5,
        },
    )
    items = data.get("items") or []
    clean = [_clean_attempt(i) for i in items if isinstance(i, dict)]
    exact = next((i for i in clean if str(i.get("attempt_id")) == str(attempt_id)), None)
    return exact or (clean[0] if clean else None)


async def get_transcript(interaction_id: str) -> list[dict]:
    """Turn-by-turn transcript for a connected call (`<YYYYMMDD>/<id>`)."""
    interaction_id = (interaction_id or "").strip()
    if not INTERACTION_ID_RE.fullmatch(interaction_id) or ".." in interaction_id:
        raise SarvamError("Invalid interaction_id format.", 400)
    path = f"{_analytics_base()}/transcripts/{quote(interaction_id, safe='/')}"
    data = await _request("GET", path)
    return data.get("messages") or []


async def get_interaction_transcript(attempt_id: str, interaction_id: str | None = None) -> list[dict]:
    """Fallback: Analytics `interactions` with `include_transcript=true`.

    Returns list of {role: agent|user, text} entries (English translation when present).
    """
    start, end = _window()
    conditions = []
    if interaction_id:
        conditions.append({"field": "interaction_id", "operator": "equals", "value": str(interaction_id)})
    params = {
        "start_datetime": start,
        "end_datetime": end,
        "include_transcript": "true",
        "limit": 10,
    }
    if conditions:
        params["filter_conditions"] = json.dumps(conditions)
    data = await _request("GET", f"{_analytics_base()}/interactions", params=params)
    items = [i for i in (data.get("items") or []) if isinstance(i, dict)]
    chosen = None
    for item in items:
        # interactions `job_id` is the attempt id for outbound calls.
        if str(item.get("job_id") or "") == str(attempt_id) or str(item.get("attempt_id") or "") == str(attempt_id):
            chosen = item
            break
    if chosen is None and interaction_id:
        chosen = next((i for i in items if i.get("interaction_id") == interaction_id), None)
    if chosen is None and len(items) == 1 and not interaction_id:
        chosen = items[0]
    if not chosen:
        return []
    translated = chosen.get("translate_transcript") or []
    original = chosen.get("original_transcript") or []
    entries = translated if len(translated) == len(original) and translated else original
    out = []
    for e in entries:
        if isinstance(e, dict):
            out.append({"role": e.get("role", "user"), "text": e.get("text", "")})
    return out


def webhook_signature_state(timestamp: str, raw_body: bytes, signature: str) -> str:
    """Return 'valid' (HMAC + fresh timestamp verified), 'unsigned', or 'invalid'.

    Instant-outbound inline webhooks are delivered unsigned. Saved webhooks carry
    Sarvam-Signature and Sarvam-Timestamp headers and must pass HMAC-SHA256 plus a
    5-minute freshness window.
    """
    timestamp = (timestamp or "").strip()
    signature = (signature or "").strip()
    if not timestamp and not signature:
        return "unsigned"
    secret = config.VOICE_WEBHOOK_SECRET
    if not secret or not timestamp or not signature:
        return "invalid"
    try:
        sent_at = float(timestamp)
    except ValueError:
        return "invalid"
    if abs(time.time() - sent_at) > WEBHOOK_MAX_SKEW_SECONDS:
        return "invalid"
    expected = hmac.new(
        secret.encode(), f"{timestamp}.".encode() + raw_body, hashlib.sha256
    ).hexdigest()
    if hmac.compare_digest(expected, signature.removeprefix("sha256=").strip()):
        return "valid"
    return "invalid"


def verify_webhook_signature(timestamp: str, raw_body: bytes, signature: str) -> bool:
    """True only when a signature is present and valid.

    Inline instant-outbound webhooks are unsigned, so callers that want to accept
    them must use `webhook_signature_state` and verify against Analytics.
    """
    return webhook_signature_state(timestamp, raw_body, signature) == "valid"
