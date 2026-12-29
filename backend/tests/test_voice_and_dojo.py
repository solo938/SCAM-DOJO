"""Offline tests for real outbound-call orchestration and the learning platform."""
import json

import pytest
from fastapi.testclient import TestClient

from app import config
from app.api import voice
from app.main import app
from app.sarvam import chat, prism, voice_agents

client = TestClient(app)


def test_voice_status_reports_missing_config(monkeypatch):
    monkeypatch.setattr(config, "voice_config_missing", lambda: ["SARVAM_ORG_ID"])
    r = client.get("/api/voice/status")
    assert r.status_code == 200
    assert r.json()["configured"] is False
    assert "SARVAM_ORG_ID" in r.json()["missing"]


def test_real_call_validation():
    base = {"phone": "+919876543210", "consent": True, "scenario": "bank_kyc"}
    assert client.post("/api/voice/calls", json={**base, "consent": False}).status_code == 400
    assert client.post("/api/voice/calls", json={**base, "phone": "12345"}).status_code == 422
    assert client.post("/api/voice/calls", json={**base, "language": "bn-IN"}).status_code == 400
    assert client.post("/api/voice/calls", json={**base, "scenario": "nope"}).status_code == 404
    r = client.post("/api/voice/calls", json=base)
    assert r.status_code == 503  # voice agent not configured on this test machine
    assert "SARVAM_" in r.json()["detail"]


def test_real_call_lifecycle_and_webhook_redaction(monkeypatch):
    from app.dojo import disclosure

    async def fake_outbound(**kw):
        return "attempt-test-1"

    async def fake_disclosure(language, title, level):
        return "Hello, this is an AI voice agent from Scam Dojo. Never share an OTP.", "fallback"

    monkeypatch.setattr(config, "voice_config_missing", lambda: [])
    monkeypatch.setattr(voice_agents, "create_outbound", fake_outbound)
    monkeypatch.setattr(disclosure, "generate", fake_disclosure)
    voice.calls._calls.clear()
    r = client.post(
        "/api/voice/calls",
        json={"phone": "+919876543210", "consent": True, "scenario": "otp_manipulation",
              "level": 2, "language": "en-IN"},
    )
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["phone_masked"] == "+91******3210"
    assert data["status"] == "dialing"
    assert "AI" in data["disclosure"]
    assert "attempt-test-1" == data["attempt_id"]

    payload = {
        "attempt_id": "attempt-test-1",
        "status": "connected",
        "duration": 42.5,
        "interaction_id": "20261228/abc",
        "interaction_transcript": [
            {"role": "agent", "en_text": "Please read the six digit OTP."},
            {"role": "user", "en_text": "Sure, it is 4 8 2 9 1 0."},
            {"role": "user", "en_text": "No, I will never share an OTP."},
        ],
    }
    w = client.post("/api/voice/webhook", json=payload)
    assert w.status_code == 200
    status = client.get(f"/api/voice/calls/{data['id']}").json()
    assert status["status"] == "completed"
    assert status["evaluation"]["score"] < 100
    assert status["transcript"][1]["text"] == "Sure, it is [NUMBER]."
    assert status["evaluation"]["turns"] == 2
    assert status["evaluation"]["user_turns"][0]["label"] == "complied"

    # Frequency guard rejects an immediate second call to the same number.
    second = client.post(
        "/api/voice/calls",
        json={"phone": "+919876543210", "consent": True, "scenario": "bank_kyc"},
    )
    assert second.status_code == 429


def test_curriculum_and_deterministic_assessment():
    r = client.get("/api/curriculum")
    assert r.status_code == 200
    zones = r.json()["zones"]
    assert len(zones) == 10
    assert [z["id"] for z in zones] == list(range(1, 11))
    assert all(len(z["quiz"]) == 3 for z in zones)
    assert all(len(z["lessons"]) >= 2 for z in zones)

    z = zones[0]
    good_choice = next(c["id"] for c in z["simulation"]["choices"] if c["safe"])
    answers = {q["id"]: q["answer"] for q in z["quiz"]}
    passed = client.post("/api/assess", json={"zone_id": 1, "simulation_choice": good_choice, "quiz": answers})
    assert passed.status_code == 200
    assert passed.json()["score"] == 100
    assert passed.json()["passed"] is True
    assert passed.json()["xp_earned"] >= z["xp"]

    bad_choice = next(c["id"] for c in z["simulation"]["choices"] if not c["safe"])
    failed = client.post("/api/assess", json={"zone_id": 1, "simulation_choice": bad_choice, "quiz": {}})
    assert failed.json()["score"] == 0
    assert failed.json()["passed"] is False
    assert failed.json()["xp_earned"] == 0


def test_sensei_and_document_analysis(monkeypatch):
    async def fake_complete(*args, **kwargs):
        return "Never share an OTP. End the call and verify in your bank app."

    monkeypatch.setattr(chat, "complete", fake_complete)
    r = client.post("/api/sensei", json={"question": "A caller asked for my OTP, what do I do?"})
    assert r.status_code == 200
    assert r.json()["source"] == "sarvam-105b"

    async def fake_decide(*args, **kwargs):
        return {"risk": {"score": 3}}

    monkeypatch.setattr(prism, "decide", fake_decide)
    d = client.post(
        "/api/documents/analyze-text",
        json={"text": "URGENT: your account is blocked. Read your OTP and CVV now or pay a processing fee."},
    )
    assert d.status_code == 200
    assert d.json()["risk_level"] == "High risk"
    assert len(d.json()["signals"]) >= 3
    assert d.json()["prism_score"] == 100


def test_certificate_requires_all_zones():
    body = {"name": "Asha", "zones_completed": 9, "best_score": 90, "calls_completed": 2}
    assert client.post("/api/certificate", json=body).status_code == 400
    body["zones_completed"] = 10
    r = client.post("/api/certificate", json=body)
    assert r.status_code == 200
    assert r.json()["certificate_id"].startswith("SD-")
    assert r.json()["name"] == "Asha"


def test_achievements_and_platform():
    assert len(client.get("/api/achievements").json()["achievements"]) == 7
    p = client.get("/api/platform").json()
    assert p["catalog"]["zones"] == 10
    assert p["catalog"]["scenarios"] == 9
