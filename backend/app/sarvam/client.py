"""One place for auth, timeouts, retries and error messages."""
import asyncio

import httpx

from ..config import API_BASE, api_key

_client: httpx.AsyncClient | None = None
RETRY_STATUSES = {429, 500, 502, 503}


class SarvamError(Exception):
    def __init__(self, message: str, status: int = 502):
        super().__init__(message)
        self.message = message
        self.status = status


def _http() -> httpx.AsyncClient:
    global _client
    if _client is None or _client.is_closed:
        _client = httpx.AsyncClient(base_url=API_BASE, timeout=30.0)
    return _client


async def post(path: str, **kwargs) -> dict:
    key = api_key()
    if not key:
        raise SarvamError("SARVAM_API_KEY is not set. Add it to the .env file.", 503)

    for attempt in range(3):
        try:
            response = await _http().post(
                path, headers={"api-subscription-key": key}, **kwargs
            )
        except httpx.HTTPError as exc:
            if attempt == 2:
                raise SarvamError(f"Could not reach Sarvam ({type(exc).__name__}).") from exc
        else:
            if response.status_code < 400:
                return response.json()
            if response.status_code not in RETRY_STATUSES or attempt == 2:
                raise SarvamError(
                    f"Sarvam {path} returned {response.status_code}: {response.text[:300]}"
                )
        await asyncio.sleep(0.6 * (attempt + 1))
    raise SarvamError("Sarvam request failed.")
