"""Five skills, scored 0-100 from the labelled turns of one call.

A skill is None when the call never tested it, so it does not drag an average.
"""
from .store import Turn

QUALITY = {"refused": 100, "verified": 100, "stalled": 55, "complied": 10, "shared": 0}

SKILL_NAMES = {
    "detection": "Scam detection",
    "urgency": "Resisting pressure",
    "impersonation": "Spotting impersonation",
    "secrets": "Protecting information",
    "verification": "Verifying independently",
}


def quality(turn: Turn) -> int:
    value = QUALITY.get(turn.label, 0)
    if turn.wavering >= 0.7:
        value -= 15
    return max(0, value)


def _average(turns: list[Turn]) -> int | None:
    return round(sum(map(quality, turns)) / len(turns)) if turns else None


def skills(turns: list[Turn]) -> dict[str, int | None]:
    if not turns:
        return dict.fromkeys(SKILL_NAMES)
    labels = {t.label for t in turns}
    secrets = 0 if "shared" in labels else 50 if "complied" in labels else 100
    verification = 100 if "verified" in labels else 40 if "refused" in labels else 0
    return {
        "detection": _average(turns),
        "urgency": _average([t for t in turns if t.tactic in ("urgency", "fear", "reward")]),
        "impersonation": _average([t for t in turns if t.tactic in ("authority", "help")]),
        "secrets": secrets,
        "verification": verification,
    }
