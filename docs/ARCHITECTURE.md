# Architecture

One FastAPI service holds the Sarvam key and serves the built React app.

Each turn: Saaras transcribes, local code redacts, Prism labels the reply, a
state machine picks the next tactic, Sarvam 105B writes the caller line, a local
check filters it and Bulbul speaks it.

After the call: the score is computed from the labels, Sarvam 105B writes short
advice and Mayura translates it.

| Endpoint | Output |
| --- | --- |
| GET /api/health | whether a key is configured |
| GET /api/scenarios | scenarios and languages |
| POST /api/sessions | session ID, opening and warning audio |
| POST /api/sessions/{id}/turns | transcript, label, caller audio, call status |
| POST /api/sessions/{id}/end | score, mistakes, skills, tactic replay |
| POST /api/sessions/{id}/romanize | one caller line in English letters |
| POST /api/sessions/{id}/reason | grade for the learner's reasoning |

Sessions live in memory for 30 minutes, so run a single server process.
