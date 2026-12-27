"""Sarvam 105B chat completions (v1 serves both model IDs)."""
from .client import post


async def complete(
    model: str, messages: list[dict], max_tokens: int, temperature: float = 0.6
) -> str:
    body = await post(
        "/v1/chat/completions",
        json={
            "model": model,
            "messages": messages,
            "max_tokens": max_tokens,
            "temperature": temperature,
            # Thinking is on by default and can use up max_tokens.
            "reasoning_effort": None,
        },
    )
    return (body["choices"][0]["message"].get("content") or "").strip()
