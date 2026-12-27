"""Scenario data and the branching tactic engine. No network calls here."""
import json
from functools import lru_cache
from pathlib import Path

from .levels import LEVELS

DATA = Path(__file__).resolve().parents[1] / "data"

# How the caller answers each kind of reply, in order of preference.
BRANCHES = {
    "refused": ("urgency", "fear", "help", "reward"),
    "stalled": ("authority", "help", "reward", "urgency"),
    "verified": ("fear", "urgency", "authority", "reward"),
}


def _load(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


@lru_cache
def languages() -> dict:
    return _load(DATA / "languages.json")


@lru_cache
def tactics() -> dict:
    return _load(DATA / "tactics.json")


@lru_cache
def scenarios() -> dict:
    files = sorted((DATA / "scenarios").glob("*.json"))
    return {s["id"]: s for s in map(_load, files)}


def advance(
    scenario_id: str,
    turn: int,
    label: str,
    wavering: float,
    level: int = 2,
    used: tuple[str, ...] = (),
) -> tuple[str, bool]:
    """Pick the caller's next tactic from the reply and say whether the call ends."""
    rules = LEVELS[level]
    plan = scenarios()[scenario_id]["tactics"]
    firm = label in ("refused", "verified") and wavering < 0.4
    if turn >= rules.max_turns or label == "shared" or (firm and turn >= rules.min_turns):
        return "close", True
    # Someone about to give in gets pushed to act, as a real caller would.
    if label == "complied" or wavering >= 0.7:
        if turn >= rules.min_turns:
            return "close", True
        return "action", False
    options = [t for t in BRANCHES.get(label, ()) if t in plan]
    fresh = [t for t in options if t not in used]
    if fresh:
        return fresh[0], False
    last = used[-1] if used else None
    return next((t for t in options if t != last), plan[turn % len(plan)]), False
