"""Stateless HMAC-signed proof tokens for zone passes, exam passes and boss clears.

Deterministic verification — never issued or graded by an LLM. The signing key is
derived from server-side secrets (never sent to clients), so bare client progress
counts cannot mint certificates.
"""
import base64
import hashlib
import hmac
import json
import os
import time

from .. import config


def _secret() -> bytes:
    explicit = os.getenv("DOJO_TOKEN_SECRET", "").strip()
    seed = explicit or config.api_key() or "scam-dojo-local-dev-signing-key"
    return hashlib.sha256(f"scam-dojo-v1|{seed}".encode()).digest()


def _b64(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def _unb64(text: str) -> bytes:
    pad = "=" * (-len(text) % 4)
    return base64.urlsafe_b64decode(text + pad)


def sign(purpose: str, claims: dict, ttl_seconds: int = 60 * 60 * 24 * 30) -> str:
    body = {
        "purpose": purpose,
        "exp": int(time.time()) + ttl_seconds,
        "claims": claims,
    }
    payload = _b64(json.dumps(body, separators=(",", ":"), sort_keys=True).encode())
    sig = hmac.new(_secret(), payload.encode(), hashlib.sha256).digest()
    return f"{payload}.{_b64(sig)}"


def verify(token: str, purpose: str) -> dict | None:
    if not token or not isinstance(token, str) or token.count(".") != 1 or len(token) > 4000:
        return None
    payload, sig = token.split(".")
    try:
        expected = hmac.new(_secret(), payload.encode(), hashlib.sha256).digest()
        if not hmac.compare_digest(expected, _unb64(sig)):
            return None
        body = json.loads(_unb64(payload).decode())
    except Exception:
        return None
    if not isinstance(body, dict):
        return None
    if body.get("purpose") != purpose:
        return None
    if not isinstance(body.get("exp"), (int, float)) or body["exp"] < time.time():
        return None
    claims = body.get("claims")
    return claims if isinstance(claims, dict) else None
