"""Four difficulty levels. The browser recommends one; the server applies it."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Level:
    id: int
    name: str
    description: str
    max_turns: int
    min_turns: int  # a firm refusal cannot end the call before this
    style: str


LEVELS = {
    1: Level(1, "Beginner", "Obvious warning signs", 4, 2,
             "Be clumsy and pushy, so the warning signs are easy to spot."),
    2: Level(2, "Intermediate", "Convincing impersonation", 5, 3,
             "Sound professional and believable. Answer doubts calmly."),
    3: Level(3, "Advanced", "Several tactics at once", 6, 3,
             "Combine this turn's tactic with a second pressure tactic. Have a ready "
             "explanation for every doubt."),
    4: Level(4, "Expert", "Subtle social engineering", 6, 4,
             "Be polite, patient and subtle. Never sound desperate. Build trust first "
             "and make the request seem routine."),
}
