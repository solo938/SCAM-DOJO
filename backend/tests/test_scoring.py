from app.dojo.scoring import score, verdict
from app.dojo.store import Turn


def turn(label, wavering=0.1):
    return Turn(1, "urgency", "x", label, 0.9, wavering)


def test_refusing_scores_full():
    assert score([turn("refused"), turn("refused")]) == 100


def test_giving_in_is_punished():
    assert score([turn("shared")]) == 55
    assert score([turn("complied"), turn("shared")]) == 20


def test_score_never_drops_below_zero():
    assert score([turn("shared")] * 4) == 0


def test_no_turns():
    assert score([]) == 0
    assert verdict(0, 0) == "No replies yet"
