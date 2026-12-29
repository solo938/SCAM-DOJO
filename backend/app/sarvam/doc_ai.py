"""Sarvam Document AI Parse job client — verified endpoints.

POST /doc-ai/v1/job/parse (multipart: file, language, output_format; Idempotency-Key header)
GET  /doc-ai/v1/job/{job_id}/status
GET  /doc-ai/v1/job/{job_id}/results
"""
import asyncio
import uuid

import httpx

from ..config import api_key
from .client import SarvamError, _http


def _headers() -> dict:
    key = api_key()
    if not key:
        raise SarvamError("SARVAM_API_KEY is not set. Add it to the .env file.", 503)
    return {"api-subscription-key": key}


def _detail(response: httpx.Response) -> str:
    try:
        body = response.json()
        for key in ("message", "detail", "code"):
            if isinstance(body, dict) and body.get(key):
                return str(body[key])
    except ValueError:
        pass
    return response.text[:300]


def _json(response: httpx.Response, context: str) -> dict:
    try:
        body = response.json()
    except ValueError as exc:
        raise SarvamError(f"Document AI {context} returned non-JSON response.") from exc
    if not isinstance(body, dict):
        raise SarvamError(f"Document AI {context} returned unexpected response shape.")
    return body


async def parse_document(filename: str, data: bytes, language: str = "en-IN") -> str:
    """Upload a document in memory and return its job_id (201). Nothing is saved to disk."""
    if not filename or not data:
        raise SarvamError("Empty document.", 400)
    try:
        response = await _http().post(
            "/doc-ai/v1/job/parse",
            headers={**_headers(), "Idempotency-Key": idempotency_key()},
            files=[("file", (filename, data, "application/octet-stream"))],
            data={"language": language, "output_format": "md"},
            timeout=90.0,
        )
    except httpx.HTTPError as exc:
        raise SarvamError(f"Could not reach Sarvam Document AI ({type(exc).__name__}).") from exc
    if response.status_code >= 400:
        raise SarvamError(
            f"Sarvam Document AI ({response.status_code}): {_detail(response)}",
            402 if response.status_code == 402 else (401 if response.status_code == 401 else 502),
        )
    body = _json(response, "parse")
    job_id = body.get("job_id") or (body.get("data") or {}).get("job_id")
    if not job_id:
        raise SarvamError("Document AI did not return a job_id.")
    return str(job_id)


def _extract_blocks(body: dict) -> str:
    root = body
    for key in ("digitise", "result", "data"):
        if isinstance(root.get(key), dict) and (
            "documents" in root[key] or "pages" in root[key]
        ):
            root = root[key]
            break
    parts: list[str] = []
    for doc in root.get("documents") or []:
        if not isinstance(doc, dict):
            continue
        for page in doc.get("pages") or []:
            if not isinstance(page, dict):
                continue
            for block in page.get("blocks") or []:
                if isinstance(block, dict) and block.get("text"):
                    parts.append(str(block["text"]))
    if not parts:
        for page in root.get("pages") or []:
            if isinstance(page, dict):
                if page.get("markdown"):
                    parts.append(str(page["markdown"]))
                elif isinstance(page.get("blocks"), list):
                    for block in page["blocks"]:
                        if isinstance(block, dict) and block.get("text"):
                            parts.append(str(block["text"]))
    if not parts and isinstance(root.get("markdown"), str):
        parts.append(root["markdown"])
    if not parts and isinstance(root.get("text"), str):
        parts.append(root["text"])
    return "\n".join(parts)


async def wait_and_extract(job_id: str, timeout: float = 90.0) -> str:
    """Poll until terminal status, then join parsed text blocks."""
    deadline = asyncio.get_running_loop().time() + timeout
    status = "pending"
    while asyncio.get_running_loop().time() < deadline:
        try:
            response = await _http().get(
                f"/doc-ai/v1/job/{job_id}/status", headers=_headers(), timeout=30.0
            )
        except httpx.HTTPError as exc:
            raise SarvamError(f"Could not reach Sarvam Document AI ({type(exc).__name__}).") from exc
        if response.status_code >= 400:
            raise SarvamError(
                f"Sarvam Document AI ({response.status_code}): {_detail(response)}",
                502 if response.status_code >= 500 else response.status_code,
            )
        body = _json(response, "status")
        status = str(body.get("status") or (body.get("data") or {}).get("status") or "")
        if status in ("completed", "partially_completed", "failed", "rejected"):
            break
        await asyncio.sleep(1.0)
    if status not in ("completed", "partially_completed"):
        raise SarvamError(f"Document parsing ended with status: {status or 'timeout'}.")
    try:
        response = await _http().get(
            f"/doc-ai/v1/job/{job_id}/results", headers=_headers(), timeout=60.0
        )
    except httpx.HTTPError as exc:
        raise SarvamError(f"Could not reach Sarvam Document AI ({type(exc).__name__}).") from exc
    if response.status_code >= 400:
        raise SarvamError(
            f"Sarvam Document AI ({response.status_code}): {_detail(response)}",
            502 if response.status_code >= 500 else response.status_code,
        )
    return _extract_blocks(_json(response, "results"))


def idempotency_key() -> str:
    return uuid.uuid4().hex
