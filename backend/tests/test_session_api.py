"""Whole call with Sarvam mocked. Uses no credits."""
import pytest
from fastapi.testclient import TestClient

from app.api import limits
from app.dojo import coach
from app.main import app
from app.sarvam import chat, prism, stt, translate, transliterate, tts


@pytest.fixture
def seen(monkeypatch):
    seen = {"prompts": [], "label": "stalled", "line": "जल्दी कीजिए।"}

    async def fake_post(path, **kwargs):
        if path == "/speech-to-text":
            return {"transcript": "मेरा OTP 482913 है"}
        if path == "/text-to-speech":
            return {"audios": ["UklGRg=="]}
        if path == "/v2/systemone":
            seen["prompts"].append(str(kwargs["json"]))
            asked = kwargs["json"]["questions"]
            if "q0" in asked:
                return {"answers": {
                    k: {"choice": "urgency", "probabilities": {"urgency": 0.9}} for k in asked
                }}
            if "depth" in asked:
                return {"answers": {"depth": {"score": 3.0}, "sign": {"noul": 0.9},
                                    "check": {"noul": 0.2}}}
            label = seen["label"]
            return {"answers": {
                "action": {"choice": label, "probabilities": {label: 0.91}},
                "wavering": {"noul": 0.2},
            }}
        if path == "/v1/chat/completions":
            seen["prompts"].append(str(kwargs["json"]))
            return {"choices": [{"message": {"content": seen["line"]}}]}
        if path == "/translate":
            return {"translated_text": "अनुवाद"}
        if path == "/transliterate":
            return {"transliterated_text": "jaldi kijiye"}
        raise AssertionError(path)

    for module in (stt, tts, chat, prism, translate, transliterate):
        monkeypatch.setattr(module, "post", fake_post)
    tts._cache.clear()
    limits.hits.clear()
    limits.daily.clear()
    return seen


def start(client):
    response = client.post("/api/sessions", json={"scenario": "bank_kyc", "language": "hi-IN"})
    assert response.status_code == 200
    return response.json()["session_id"]


def reply(client, session_id):
    files = {"audio": ("a.webm", b"fake", "audio/webm;codecs=opus")}
    return client.post(f"/api/sessions/{session_id}/turns", files=files)


def test_full_call_redacts_before_models(seen):
    client = TestClient(app)
    session_id = start(client)
    turn = reply(client, session_id).json()
    assert "482913" not in turn["transcript"]
    assert seen["prompts"] and not any("482913" in p for p in seen["prompts"])
    card = client.post(f"/api/sessions/{session_id}/end").json()
    assert card["score"] == 92
    assert card["mistakes"][0]["better_reply"] == "अनुवाद"
    assert reply(client, session_id).status_code == 409


def test_unsafe_caller_line_is_replaced(seen):
    seen["line"] = "Visit www.evil.com or call 9876543210"
    client = TestClient(app)
    turn = reply(client, start(client)).json()
    assert "evil" not in turn["caller_text"]


def test_unknown_scenario_and_session(seen):
    client = TestClient(app)
    bad = client.post("/api/sessions", json={"scenario": "x", "language": "hi-IN"})
    assert bad.status_code == 404
    assert reply(client, "nope").status_code == 404


def test_missing_key_gives_clear_error(monkeypatch):
    monkeypatch.setenv("SARVAM_API_KEY", "")
    tts._cache.clear()
    limits.hits.clear()
    response = TestClient(app).post(
        "/api/sessions", json={"scenario": "bank_kyc", "language": "hi-IN"}
    )
    assert response.status_code == 503
    assert "SARVAM_API_KEY" in response.json()["detail"]


def test_replay_skills_romanize_and_reason(seen):
    client = TestClient(app)
    session_id = start(client)
    reply(client, session_id)
    url = f"/api/sessions/{session_id}"
    assert client.post(f"{url}/reason", data={"text": "too early"}).status_code == 409
    card = client.post(f"{url}/end").json()
    assert card["replay"][0]["segments"][0]["tactic"] == "urgency"
    assert card["replay"][1]["label"] == "stalled"
    assert len(card["replay"]) == 3
    assert card["skills"]["secrets"] == 100 and card["skills"]["urgency"] is None
    assert client.post(f"{url}/romanize", json={"line": 0}).json()["text"] == "jaldi kijiye"
    assert client.post(f"{url}/romanize", json={"line": 99}).status_code == 404
    result = client.post(f"{url}/reason", data={"text": "OTP 482913 asked"}).json()
    assert result["score"] == 100 and "482913" not in result["reason"]
    assert result["feedback"] == "अनुवाद"


def test_every_language_and_scenario_starts(seen):
    client = TestClient(app)
    catalog = client.get("/api/scenarios").json()
    for scenario in catalog["scenarios"]:
        for language in catalog["languages"]:
            limits.hits.clear()
            body = {"scenario": scenario["id"], "language": language["code"], "level": 4}
            assert client.post("/api/sessions", json=body).status_code == 200
