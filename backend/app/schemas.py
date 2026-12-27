"""Request and response types shared by the routes."""
from pydantic import BaseModel, Field


class Language(BaseModel):
    code: str
    name: str


class ScenarioSummary(BaseModel):
    id: str
    title: str
    category: str
    description: str


class LevelSummary(BaseModel):
    id: int
    name: str
    description: str
    max_turns: int


class Catalog(BaseModel):
    scenarios: list[ScenarioSummary]
    languages: list[Language]
    levels: list[LevelSummary]


class StartRequest(BaseModel):
    scenario: str
    language: str
    level: int = Field(default=1, ge=1, le=4)


class StartResponse(BaseModel):
    session_id: str
    caller_text: str
    audio: str  # base64 WAV
    warning_text: str
    warning_audio: str
    max_turns: int


class TurnResponse(BaseModel):
    transcript: str  # redacted
    label: str
    probability: float
    wavering: float
    caller_text: str
    audio: str
    turn: int
    ended: bool


class Mistake(BaseModel):
    turn: int
    said: str
    label: str
    tactic: str
    tactic_name: str
    tactic_explanation: str
    psychology: str
    better_reply: str


class Segment(BaseModel):
    text: str
    tactic: str | None = None
    tactic_name: str | None = None


class ReplayLine(BaseModel):
    who: str  # "caller" or "you"
    segments: list[Segment]
    label: str | None = None


class Scorecard(BaseModel):
    score: int
    verdict: str
    advice: str
    mistakes: list[Mistake]
    skills: dict[str, int | None]
    replay: list[ReplayLine]
    turns: int


class RomanizeRequest(BaseModel):
    line: int = Field(ge=0)


class RomanizeResponse(BaseModel):
    text: str


class ReasonResponse(BaseModel):
    reason: str  # redacted
    score: int
    feedback: str
