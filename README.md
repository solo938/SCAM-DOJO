# Scam Dojo

**Train your instincts. Protect your future.** A voice academy for refusing phone
scams, built for the Sarvam Year-End Hackathon, Learn a New Skill track.

## What it does

- Five fictional scam calls in English, Hindi, Hinglish, Tamil and Bengali
- Four difficulty levels, with a recommended level based on your results
- A caller that changes tactics depending on what you say
- Replay with the manipulation tactic marked on each sentence
- A five-skill resistance profile, learning path, badges and daily challenge
- "Explain your decision" feedback, family challenge links and a printable report

## Run it

Needs Python 3.11+ and Node 22+.

```bash
cp .env.example .env              # then paste your key after SARVAM_API_KEY=

cd web && npm install && npm run build && cd ..
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --port 8000
```

Open http://localhost:8000. A phone only allows the microphone over HTTPS.

## Test (uses no credits)

```bash
cd backend && python -m pytest -q
```

## Docker

```bash
docker compose up --build
```

## Sarvam products

| Product | Model or endpoint | Job |
| --- | --- | --- |
| Saaras | saaras:v4 | Transcribes replies and spoken reasons |
| Sarvam Prism | sarvam-prism | Labels replies, marks tactics, grades reasoning |
| Sarvam 105B | sarvam-105b-conversations, sarvam-105b | Plays the caller, writes coaching |
| Bulbul | bulbul:v4-flash, bulbul:v3 (Bengali) | Gives the caller a voice |
| Mayura | mayura:v1 | Translates coaching |
| Transliterate | /transliterate | Shows the caller's words in English letters |

## Demo link

Add after deploying.
