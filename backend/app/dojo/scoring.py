"""Deterministic 0-100 score from the Prism labels."""
from .store import Turn

PENALTY = {"refused": 0, "verified": 0, "stalled": 8, "complied": 35, "shared": 45}


def score(turns: list[Turn]) -> int:
    if not turns:
        return 0
    total = 100
    for turn in turns:
        total -= PENALTY.get(turn.label, 0)
        if turn.label in ("refused", "verified", "stalled") and turn.wavering >= 0.7:
            total -= 5
    if turns[-1].label == "verified":
        total += 5
    return max(0, min(100, total))


def verdict(value: int, turn_count: int) -> str:
    if turn_count == 0:
        return "No replies yet"
    if value >= 85:
        return "You held your ground"
    if value >= 60:
        return "Careful, you wavered"
    return "The scam would have worked"
