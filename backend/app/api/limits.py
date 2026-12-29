"""Rate limits that protect your credits. Thread-safe, in-memory, single worker."""
import threading
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

from ..config import DAILY_CALL_LIMIT, RATE_LIMIT_PER_MINUTE

hits: dict[str, deque] = defaultdict(deque)
daily: dict[str, int] = {}
_lock = threading.Lock()


def _client_ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


def rate_limit(request: Request) -> None:
    now = time.monotonic()
    ip = _client_ip(request)
    with _lock:
        window = hits[ip]
        while window and now - window[0] > 60:
            window.popleft()
        if len(window) >= RATE_LIMIT_PER_MINUTE:
            raise HTTPException(429, "Too many requests. Wait a minute and try again.")
        window.append(now)


def count_new_call() -> None:
    """Atomically check and increment today's practice-call budget."""
    today = time.strftime("%Y-%m-%d")
    with _lock:
        # Drop stale day keys without wiping concurrent increments for today.
        for key in list(daily):
            if key != today:
                del daily[key]
        used = daily.get(today, 0)
        if used >= DAILY_CALL_LIMIT:
            raise HTTPException(429, "Today's practice call limit is used up. Try tomorrow.")
        daily[today] = used + 1
