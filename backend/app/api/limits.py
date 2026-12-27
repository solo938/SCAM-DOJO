"""Rate limits that protect your credits."""
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

from ..config import DAILY_CALL_LIMIT, RATE_LIMIT_PER_MINUTE

hits: dict[str, deque] = defaultdict(deque)
daily: dict[str, int] = {}


def rate_limit(request: Request) -> None:
    now = time.monotonic()
    ip = request.client.host if request.client else "unknown"
    window = hits[ip]
    while window and now - window[0] > 60:
        window.popleft()
    if len(window) >= RATE_LIMIT_PER_MINUTE:
        raise HTTPException(429, "Too many requests. Wait a minute and try again.")
    window.append(now)


def count_new_call() -> None:
    today = time.strftime("%Y-%m-%d")
    used = daily.get(today, 0)
    if used >= DAILY_CALL_LIMIT:
        raise HTTPException(429, "Today's practice call limit is used up. Try tomorrow.")
    daily.clear()
    daily[today] = used + 1
