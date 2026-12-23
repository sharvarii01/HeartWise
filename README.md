# HEARTWISE

**Practice Care. Build Empathy. Preserve Dignity.**

**Live Demo:** https://heartwise-six.vercel.app

Heartwise is an AI-powered elderly care communication and empathy training simulator built for nursing students, healthcare learners, and caregivers. Learners practice realistic voice and text conversations with **Margaret**, an 82-year-old fictional resident with mild memory difficulties who is hesitant about taking a shower.

Rather than forcing compliance, Heartwise trains learners to slow down, listen for unspoken fears, offer meaningful choices, obtain consent, and preserve dignity.

---

## Key Features

- **Calming Healthcare Interface:** Warm ivory, soft sage green, muted lavender, gentle beige, and dark charcoal typography with responsive layouts across desktop, tablet, and mobile.
- **Adaptive Resident AI (Margaret):** Powered by Google Gemini API with structured JSON emotional state transitions, session memory, gentle conversational pauses, occasional mild memory repetition, and strict refusal of coercion.
- **Clearly Labelled Demo Mode:** When `GEMINI_API_KEY` is omitted, the backend transparently runs an adaptive Demo Mode engine (labelled `Demo Mode · Simulated AI`) rather than pretending live AI is active.
- **Voice & Text Interaction:** Built-in Web Speech API speech recognition and `SpeechSynthesis` voice output (calm, unhurried pacing), with mute, stop-speaking, repeat-last controls, and automatic text fallback when unsupported.
- **Independent Distress Detection & Trainer Escalation:** A deterministic safety layer (zero LLM dependency) detects student overwhelm/distress, immediately pauses the simulation and speech, displays a supportive message encouraging trainer contact, and offers Resume / End options with zero penalty.
- **End-of-Session Formative Feedback:** Evaluates **Empathy, Respect, Patience, Active Listening, Consent and Personal Choice, and Reassurance** with specific quotes from the learner's conversation—never rewarding shower compliance as primary success.
- **Privacy-First Architecture:** Fictional resident only, no raw voice recordings stored, API keys strictly server-side, and optional MongoDB storage used solely for explicit opt-in anonymized summaries.

---

## Project Structure

```text
HeartWise/
├── package.json              # Convenience workspace scripts
├── .env.example              # Environment variable template
├── README.md
├── docs/
│   ├── DESIGN_NOTE.md        # One-page design, AI architecture & ethics note
│   ├── DEMO_SCRIPT.md        # Three-minute live demo walkthrough script
│   └── DEPLOYMENT.md         # Deployment guide (Vercel/Netlify + Render/Railway)
├── server/
│   ├── package.json
│   └── src/
│       ├── index.js          # Express API & routes
│       ├── config.js         # Environment config
│       ├── scenarios/        # Margaret profile & Gemini system prompt
│       ├── safety/           # Independent deterministic distress detector
│       ├── ai/               # Gemini service, Demo engine, Emotion model, Feedback
│       ├── db/               # Optional MongoDB opt-in session store
│       └── __tests__/        # Node test suite
└── client/
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx
        ├── types.ts
        ├── services/api.ts
        ├── hooks/useVoice.ts
        ├── utils/distressClient.ts
        └── components/       # Landing, Dashboard, Simulation, Voice, Distress, Feedback
```

---

## Local Setup & Execution

### Prerequisites
- **Node.js 20+** (tested with Node 24)
- **npm 10+**
- Optional: A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/)
- Optional: A **MongoDB** connection URI (Atlas or local) for opt-in saved summaries

### 1. Install dependencies
From the repository root:
```bash
npm run install:all
```

### 2. Configure environment variables
Copy `.env.example` to `server/.env`:
```bash
cp .env.example server/.env
```
Edit `server/.env`:
```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
MONGODB_URI=
```
> Leaving `GEMINI_API_KEY` blank safely starts Heartwise in clearly labelled **Demo Mode** so you can explore the full flow without an API key.

### 3. Run the application
Open two terminals from the repository root:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
npm run dev:server
```

**Terminal 2 — Frontend App (`http://localhost:5173`):**
```bash
npm run dev:client
```

Visit `http://localhost:5173` in Chrome or Edge for full voice recognition and speech synthesis support (Firefox/Safari gracefully fall back to text conversation + supported TTS).

### 4. Run automated tests & production build
```bash
npm test
npm run build
```

---

## API Endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/health` | Health check, active AI mode (`gemini` / `demo`), emotion metadata |
| `GET` | `/api/scenarios` | Returns scenario list & Margaret profile |
| `POST` | `/api/safety/check` | Independent deterministic distress check |
| `POST` | `/api/chat` | Runs distress check → Gemini (or clearly labelled Demo engine) |
| `POST` | `/api/feedback` | Generates 6-dimension formative feedback report |
| `GET` / `POST` | `/api/sessions` | Optional opt-in anonymized summary persistence (MongoDB only) |

---

## Ethical & Educational Disclaimer

Heartwise is an **educational simulation**, not a real healthcare service or competency certification tool. Margaret is an AI-generated fictional resident. AI-generated dialogue and feedback may occasionally be inaccurate. Do not enter real patient names, health records, or personally identifiable information.

## Additional Documentation
- [One-Page Design Note](docs/DESIGN_NOTE.md)
- [Three-Minute Demo Walkthrough Script](docs/DEMO_SCRIPT.md)
- [Deployment Instructions](docs/DEPLOYMENT.md)
