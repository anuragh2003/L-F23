import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request


class WriteRateLimiter:
    def __init__(self, requests: int = 20, window_seconds: int = 60) -> None:
        self.limit = requests
        self.window = window_seconds
        self._events: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str, now: float | None = None) -> None:
        current = time.monotonic() if now is None else now
        events = self._events[key]
        while events and current - events[0] >= self.window:
            events.popleft()
        if len(events) >= self.limit:
            raise HTTPException(status_code=429, detail="Too many write requests. Try again shortly.")
        events.append(current)


def enforce_write_limit(request: Request) -> None:
    if request.method not in {"POST", "PUT", "PATCH", "DELETE"}:
        return
    address = request.client.host if request.client else "unknown"
    limiter: WriteRateLimiter = request.app.state.write_limiter
    limiter.check(address)
