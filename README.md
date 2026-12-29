# Scam Dojo 🥋

> **Train to recognize, question, and resist scams — before a real scammer contacts you.**

Scam Dojo is an interactive scam-awareness and digital-safety learning platform designed to help people recognize scams, understand social-engineering tactics, and practise making safer decisions in realistic simulated situations.

Instead of simply reading about online scams, users learn by interacting with scenarios, making decisions, receiving feedback, and tracking their progress.

Built with React, TypeScript, FastAPI, Supabase, and Sarvam AI, Scam Dojo combines interactive learning, multilingual experiences, AI-powered voice interactions, and personalized learning progression.

> [!IMPORTANT]
> **Live Call Feature Limitation:** Live scam-call practice is currently restricted to a verified phone number. This is due to Exotel's free-tier restrictions on outbound calling. Broader outbound calling support requires an appropriate Exotel plan and verification.

---

## 🎥 Product Demo

<!-- Add your product walkthrough video here -->

**Coming soon!**

Replace this section with your video once uploaded:

[![Scam Dojo Demo](YOUR_VIDEO_THUMBNAIL_URL)](YOUR_VIDEO_URL)

---

## 🌐 Live Application

**Live Website:** https://scam-dojo-7n1o.onrender.com/

**GitHub Repository:** https://github.com/solo938/SCAM-DOJO

---

## 🎯 Why Scam Dojo?

Online scams increasingly exploit human psychology rather than technical vulnerabilities.

Scammers use:
- Urgency and fear.
- Impersonation of banks, government agencies, and trusted organizations.
- Fake customer support.
- Phishing messages and malicious links.
- Social engineering and emotional manipulation.
- Voice-based scams and fraudulent calls.

Most people know that scams exist, but recognizing one in a real situation is much harder.

Scam Dojo addresses this gap through interactive, scenario-based learning.

**The objective is simple: make people better prepared before they encounter a real scam.**

---

## ✨ Features

### 1. Interactive Learning Zones

A structured collection of learning zones covering different scam categories and digital-safety topics.

- Explore different scam types.
- Understand how scammers operate.
- Learn common warning signs.
- Discover safer responses.
- Access language-aware learning content.

### 2. Scenario-Based Scam Practice

Learn by making decisions in simulated scam situations.

- Interactive scenarios.
- Multiple response choices.
- Contextual feedback.
- Explanations of risky and safe decisions.
- Practical lessons based on each interaction.

### 3. Scam Dojo Practice Experience

A dedicated environment for practising scam recognition.

- Realistic simulated interactions.
- Step-by-step decision-making.
- Immediate feedback.
- Reinforcement of safe online behaviour.

### 4. Ultimate Track

A guided learning journey that helps users progress through the platform.

- Structured learning progression.
- Organized learning activities.
- Progress-aware experience.
- A clearer path through the available learning material.

### 5. Achievements

A dedicated achievement system that reflects learning and practice milestones.

- Achievement tracking.
- Learning milestones.
- Completion-based progression.
- Unlockable achievements based on activity.

### 6. Cloud Progress Tracking

Supabase provides authentication and cloud-backed functionality.

- Account-based learning experience.
- Persistent authentication sessions.
- Cloud-backed progress functionality.
- User-specific learning activity.

### 7. Authentication

Authentication powered by Supabase.

- Create an account.
- Sign in and sign out.
- Email verification.
- Persistent sessions.
- Account-based access to supported features.

### 8. Live Call Arena

An AI-powered voice practice experience designed to expose learners to realistic scam-call situations.

- Live voice interactions through the Sarvam backend integration.
- Real-time conversational practice.
- Simulated scam-training experiences.
- Call status and stopping controls.
- Consent and AI disclosure in the calling experience.
- Verified-number restrictions for the current Exotel free-tier setup.

### 9. Multilingual Learning

Scam awareness should be accessible to people across language backgrounds.

Scam Dojo includes language-aware learning experiences, including Hindi localization, with support for multilingual voice experiences through Sarvam AI.

---

## 🧠 How It Works

A typical learner journey:

1. **Sign up:** Create an account and verify your email.
2. **Explore:** Browse learning zones and available topics.
3. **Learn:** Understand common scam techniques and warning signs.
4. **Practise:** Enter interactive scenarios and make decisions.
5. **Experience:** Use voice-based practice where available.
6. **Review:** Receive feedback and explanations.
7. **Progress:** Track learning activity and achievements.
8. **Repeat:** Continue practising to build confidence and awareness.

Scam Dojo transforms passive scam awareness into active learning.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| TypeScript | Type-safe frontend development |
| Vite | Frontend development and build tooling |
| Tailwind CSS | UI styling |
| Lucide React | Interface icons |
| Python | Backend development |
| FastAPI | Backend API framework |
| Uvicorn | ASGI application server |
| Supabase Auth | Authentication and email verification |
| Supabase | Cloud-backed application functionality |
| Sarvam AI | Conversational AI, speech and voice-agent capabilities |
| Exotel | Telephony integration for live calls |
| Render | Application hosting |
| Cloudflare | Additional deployment and edge-platform integration |
| Docker | Containerized application deployment |
| GitHub | Source control and repository hosting |

---

## 🇮🇳 Sarvam AI — Voice and Conversational AI

A major part of Scam Dojo's voice experience is built around **Sarvam AI**, particularly its Voice Agents platform.

The integration brings together conversational intelligence, speech recognition, speech generation, and telephony to support realistic voice-based scam-awareness practice.

### Sarvam products and technologies

#### 1. Sarvam Voice Agents (Samvaad)

The central voice-agent platform used in the Live Call Arena integration.

- AI-powered conversational voice agents.
- Real-time voice interactions.
- Agent orchestration and conversation handling.
- Telephony connectivity.
- Support for multilingual conversational experiences.
- Agent configuration and monitoring capabilities.

The platform is intended to power realistic AI-driven scam-call training experiences.

#### 2. Sarvam 105B Conversations

Sarvam's conversational AI capability, intended to support natural dialogue and conversational reasoning within voice-agent experiences.

It provides the conversational intelligence layer for interactions that need to feel more natural and context-aware.

#### 3. Saaras — Speech Recognition

Sarvam's speech-to-text technology.

Used as part of the voice-agent technology stack to interpret spoken input and convert speech into text for conversational processing.

#### 4. Bulbul — Text-to-Speech

Sarvam's text-to-speech technology.

Used as part of the voice-agent technology stack to generate natural-sounding spoken responses.

### Voice-agent architecture

The intended voice interaction pipeline:

```text
       Incoming / Outgoing Call
                 |
                 v
             Exotel
                 |
                 v
        Sarvam Voice Agents
             (Samvaad)
                 |
        +--------+--------+
        |        |        |
        v        v        v
      Saaras   105B     Bulbul
       STT   Conversations TTS
        |        |        |
        +--------+--------+
                 |
                 v
        Conversational Voice
             Interaction
                 |
                 v
          Scam Dojo Backend
                 |
                 v
          Live Call Arena
```

**Integration status:** The Live Call Arena's Sarvam backend API integration has been added. The Voice Agents platform configuration was also prepared, but full operational setup requires the corresponding Sarvam organization, workspace, application, connection, and phone configuration.

### Sarvam configuration

The backend integration uses configuration such as:

- `SARVAM_API_KEY`
- `SARVAM_VOICE_API_KEY`
- `SARVAM_ORG_ID`
- `SARVAM_WORKSPACE_ID`
- `SARVAM_AGENT_APP_ID`
- `SARVAM_CONNECTION_ID`
- `SARVAM_AGENT_PHONE_NUMBER`
- `SARVAM_AGENT_APP_VERSION`

All private credentials are maintained on the backend.

---

## 📞 Exotel Integration

Scam Dojo uses Exotel as its telephony integration for the live-call experience.

Exotel connects the telephone network to the Sarvam Voice Agents runtime.

The configured Sarvam Exotel runtime endpoint is:

```text
https://apps.sarvam.ai/api/app-runtime/channels/exotel
```

The integration is intended to support live AI-powered scam-call practice.

**Current limitation:** Exotel's free tier restricts outbound calling. Consequently, live calls are currently limited to a verified phone number. Wider availability depends on Exotel's plan and verification requirements.

---

## 🏗️ System Architecture

Scam Dojo follows a frontend-backend architecture.

```text
                 USER
                   |
                   v
          React + TypeScript
              Frontend
                   |
                   | HTTP /api/*
                   |
                   v
             FastAPI Backend
                   |
       +-----------+-----------+
       |           |           |
       v           v           v
    Supabase    Sarvam AI   Scenario &
    Auth &      Voice       Application
    Cloud       Agents      Services
    Data            |
                    v
                  Exotel
                    |
                    v
               Live Calls
                   |
                   v
             Render Hosting

       GitHub: Source Control
       Cloudflare: Supporting Edge /
                   Deployment Services
```

### Frontend

The React application provides the user interface and interactive learning experience.

Frontend API requests use the `/api` prefix.

### Backend

FastAPI manages application routes, scenario-related functionality, and integrations with external services.

### Supabase

Supabase provides authentication, email verification, and configured cloud functionality.

### Sarvam AI

Sarvam services support conversational AI, speech recognition, speech generation, and voice-agent workflows.

### Exotel

Exotel provides the telephony connection for the live-call experience.

---

## 🔐 Authentication and Cloud Data

Supabase is used for authentication and cloud-backed application functionality.

The frontend uses:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Authentication includes email verification and persistent sessions.

Additional server-side Supabase configuration is kept on the backend.

Database security policies and Row Level Security should be configured appropriately for all user-owned data.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 22+
- npm
- Python 3.11+
- Git
- A Supabase project
- Sarvam AI credentials for the integrations you intend to run

### 1. Clone the repository

```bash
git clone https://github.com/solo938/SCAM-DOJO.git

cd SCAM-DOJO
```

### 2. Configure frontend environment variables

Create `web/.env.local`.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

### 3. Configure backend environment variables

Create the appropriate backend environment configuration for your local setup.

Refer to the environment variables section below.

### 4. Install frontend dependencies

```bash
cd web

npm install
```

### 5. Install backend dependencies

From the project root:

```bash
python3 -m venv .venv

source .venv/bin/activate

pip install -r backend/requirements.txt
```

### 6. Start the backend

From the project root:

```bash
uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
```

### 7. Start the frontend

Open another terminal:

```bash
cd web

npm run dev
```

Open:

```text
http://localhost:5173
```

The Vite development server proxies `/api` requests to the local FastAPI backend at port 8000.

### 8. Build the frontend

```bash
cd web

npm run build
```

This performs TypeScript validation and creates the production frontend build in `web/dist`.

---

## ⚙️ Environment Variables

Configure environment variables locally or through your deployment provider.

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL for frontend |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable client key |
| `SUPABASE_URL` | Supabase project URL for backend |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |
| `SUPABASE_SECRET_KEY` | Server-side Supabase secret, if required |
| `SUPABASE_JWKS_URL` | Supabase JWKS endpoint |
| `SARVAM_API_KEY` | Sarvam API credential |
| `SARVAM_VOICE_API_KEY` | Sarvam voice API credential |
| `SARVAM_ORG_ID` | Sarvam organization identifier |
| `SARVAM_WORKSPACE_ID` | Sarvam workspace identifier |
| `SARVAM_AGENT_APP_ID` | Sarvam agent application identifier |
| `SARVAM_CONNECTION_ID` | Sarvam connection identifier |
| `SARVAM_AGENT_PHONE_NUMBER` | Configured agent phone number |
| `SARVAM_AGENT_APP_VERSION` | Sarvam agent application version |
| `DAILY_CALL_LIMIT` | Configured daily call limit |

**Important:**

- Never commit real API keys or credentials.
- Never expose `SUPABASE_SECRET_KEY` to frontend code.
- Keep private Sarvam credentials on the backend.
- Vite variables prefixed with `VITE_` are embedded into the frontend during the build process.
- Production Docker builds must receive the two `VITE_SUPABASE_*` values as build arguments.

---

## ☁️ Deployment

### Render

The current production application is hosted on Render.

**Live URL:** https://scam-dojo-7n1o.onrender.com/

The Dockerfile:

1. Builds the React frontend using Node.js.
2. Installs Python backend dependencies.
3. Copies the FastAPI application.
4. Copies the frontend production build into the backend image.
5. Starts the application using Uvicorn.

Frontend environment variables must be supplied during the Docker build.

Backend environment variables must be configured in the Render service environment.

### Cloudflare

Cloudflare has also been explored for additional deployment and edge-platform integration.

The Render URL above is the documented production application endpoint. Update this section if a Cloudflare Pages deployment, Worker, custom domain, or proxy becomes part of the active production setup.

### GitHub

Source code is maintained in GitHub.

Repository:

https://github.com/solo938/SCAM-DOJO

---

## 📁 Project Structure

```text
SCAM-DOJO/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── data/
│   │   │   └── scenarios/
│   │   └── ...
│   │
│   └── requirements.txt
│
├── web/
│   ├── src/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── screens/
│   │   ├── api.ts
│   │   └── ...
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── Dockerfile
├── .gitignore
└── README.md
```

---

## 🛡️ Security and Responsible Use

Scam Dojo is an educational platform intended to help users recognize and avoid scams.

- Practice scenarios should use fictional or appropriately anonymized information.
- Do not use the platform to deceive or target real people.
- Keep API credentials and private keys out of source control.
- Protect user data through appropriate authentication and database access policies.
- Treat user-submitted content as untrusted input.
- Clearly distinguish simulated scenarios from real-world interactions.
- Use consent and AI disclosure for live voice interactions.
- Follow the privacy policies and terms of all integrated services.

---

## 🔮 Future Improvements

- More scam categories and realistic scenarios.
- Expanded regional-language support.
- More voice-agent scenarios.
- Broader verified telephony support.
- Improved voice-based practice experiences.
- More transparent achievement unlock conditions.
- Enhanced progress analytics.
- Additional accessibility improvements.
- Expanded automated testing.
- Further deployment and infrastructure improvements.

---

## 🤝 Contributing

Contributions, suggestions, and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test your changes.
5. Submit a pull request with a clear description.

Please do not include API keys, private credentials, or sensitive personal information in commits or issues.

---

## 📄 License

This project is licensed under the **MIT License**.

See the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built to make people more aware, more confident, and harder to scam.
  <br />
  <strong>Stay alert. Think twice. Stay safe. 🥋</strong>
</p>

