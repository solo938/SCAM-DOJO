"""In-memory sessions with expiry. No audio is ever stored."""
import asyncio
import time
import uuid
from dataclasses import dataclass, field

from ..config import MAX_SESSIONS, SESSION_TTL_SECONDS


@dataclass
class Turn:
    number: int
    tactic: str
    transcript: str
    label: str
    probability: float
    wavering: float


@dataclass
class Session:
    id: str
    scenario: str
    language: str
    tactic: str
    level: int = 2
    created: float = field(default_factory=time.time)
    turns: list[Turn] = field(default_factory=list)
    history: list[dict] = field(default_factory=list)
    ended: bool = False
    reasons: int = 0
    scorecard: object | None = None
    lock: asyncio.Lock = field(default_factory=asyncio.Lock)


class SessionStore:
    def __init__(self, ttl: int = SESSION_TTL_SECONDS, capacity: int = MAX_SESSIONS):
        self.ttl = ttl
        self.capacity = capacity
        self._sessions: dict[str, Session] = {}

    def _expire(self) -> None:
        cutoff = time.time() - self.ttl
        for key in [k for k, s in self._sessions.items() if s.created < cutoff]:
            del self._sessions[key]
        while len(self._sessions) >= self.capacity:
            del self._sessions[next(iter(self._sessions))]

    def create(
        self, scenario: str, language: str, tactic: str, level: int = 2
    ) -> Session:
        self._expire()
        session = Session(uuid.uuid4().hex, scenario, language, tactic, level)
        self._sessions[session.id] = session
        return session

    def get(self, session_id: str) -> Session | None:
        session = self._sessions.get(session_id)
        if session and time.time() - session.created > self.ttl:
            del self._sessions[session_id]
            return None
        return session


store = SessionStore()
