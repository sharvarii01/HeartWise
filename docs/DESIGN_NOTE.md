# HEARTWISE — One-Page Design Note

**Tagline:** *Practice Care. Build Empathy. Preserve Dignity.*

---

## 1. Design Choices

Heartwise was designed to feel like a calm, human clinical reflection space rather than a generic chatbot or gamified arcade dashboard.

- **Palette & Tone:** Warm ivory (`#FBF8F3`), soft sage green (`#6F8F7D`), muted lavender (`#8D84A8`), gentle beige (`#EDE4D7`), and dark charcoal typography (`#2B2D2F`). Rounded cards and subtle natural shadows keep visual anxiety low during sensitive role-play.
- **Typography:** Editorial serif display headings (`Fraunces`) paired with clean humanist sans-serif (`Plus Jakarta Sans`) evoke trustworthiness, warmth, and clinical professionalism.
- **Restrained Emotional Signalling:** Margaret's emotional state is communicated through gentle colour tints, brief contextual summaries, and subtle posture notes (e.g., *"Margaret folds her hands softly and pauses."*), avoiding exaggerated cartoon expressions.
- **Dignified Artwork:** Custom editorial SVG illustrations depict the sunlit sitting room and Margaret's dignified portrait directly in the browser—sharp at any resolution, instant loading, and completely free of external image failures.

---

## 2. AI Architecture

Heartwise uses a layered, safety-first architecture:

1. **Deterministic Safety Layer (`safety/distressDetector.js` + `distressClient.ts`):** Executes *before* any LLM call on both client (zero-latency speech stop & timer pause) and server (authoritative guard). Evaluates normalized distress/overwhelm cues while guarding against false positives referring to Margaret (e.g., *"Are you feeling overwhelmed, Margaret?"*).
2. **Character & Adaptive Conversation Engine (`scenarios/margaret.js`, `ai/geminiService.js`):** Sends Gemini a tightly authored persona prompt, session transcript, current trust level (`0–100`), revealed concerns (`slipping`, `cold`, `privacy`, `independence`), rush count, and memory-repeat tracking. Gemini returns strict JSON containing Margaret's reply, emotional state, trust delta, body-language pause note, communication signals, and memory-repetition flag.
3. **Transparent Demo Mode (`ai/demoEngine.js`):** When `GEMINI_API_KEY` is absent, the backend runs a clearly labelled multi-signal semantic engine that never claims to be live AI.
4. **Voice Pipeline (`hooks/useVoice.ts`):** Browser-native Web Speech API captures speech transiently in memory (no audio uploaded or recorded) and `SpeechSynthesis` delivers Margaret's replies at a calm `0.9x` rate. Text input is always available as an automatic fallback.
5. **Formative Feedback Engine (`ai/feedbackService.js`):** Produces a 6-dimension reflection (*Empathy, Respect, Patience, Active Listening, Consent and Personal Choice, Reassurance*) grounded in exact quotes from the learner's conversation. Task compliance (agreeing to shower) is explicitly excluded as the primary metric.

---

## 3. Ethical Considerations & Privacy

- **Fictional Resident Disclosure:** Margaret is visibly labelled *"AI-Generated Fictional Resident"* on both the dashboard and simulation screen.
- **Autonomy & Non-Coercion:** System instructions and engine logic never reward pressure, orders, or threats with cooperation. Refusal is a valid, respected outcome.
- **Student Wellbeing:** Expressing distress pauses the session cleanly, cancels TTS, encourages speaking with a trainer/supervisor, and never penalises scores or diagnoses mental health.
- **Data Minimisation:** API keys remain strictly server-side. Raw voice recordings are never captured or persisted. Session history stays in browser memory unless a learner explicitly saves an anonymized summary (when MongoDB is configured) or downloads a local Markdown summary.

---

## 4. Limitations

- **Browser Voice Variability:** Web Speech API recognition is best supported in Chromium-based browsers (Chrome, Edge); voice quality depends on OS-installed TTS voices.
- **Heuristic Nuance in Demo Mode:** Without a Gemini API key, Demo Mode uses structured intent analysis rather than full open-ended language understanding.
- **Deterministic Distress Boundaries:** Keyword/regex safety layers handle common English distress expressions reliably, but subtle or idiomatic distress may require educator oversight.
- **Formative, Not Clinical:** Feedback scores are educational reflection aids and cannot substitute for supervised clinical assessment.

---

## 5. Estimated Cost per Session

Using **Google Gemini 2.5 Flash** (typical 8-turn simulation + 1 feedback report):

- Per conversation turn: ~950 input tokens + ~140 output tokens ≈ ~1,090 tokens
- 8 turns total: ~7,600 input tokens + ~1,120 output tokens
- Feedback generation: ~1,200 input tokens + ~450 output tokens
- **Total per session:** ~8,800 input tokens + ~1,570 output tokens
- **Estimated API cost:** **~US\$0.004 – \$0.008 per session** (under one cent per student session at standard Flash pricing; free tier covers classroom prototypes).

---

## 6. Future Improvements

1. **Multi-Scenario Library:** Medication refusal, sundowning confusion, mealtime assistance, and family conflict conversations.
2. **Higher-Realism Neural TTS:** Optional streaming elderly-appropriate voice synthesis (e.g., Gemini Audio / ElevenLabs) with configurable accent and warmth.
3. **Educator Dashboard:** Opt-in anonymized cohort insights showing common communication themes (e.g., percentage of learners asking permission first).
4. **Multilingual & Cultural Context Support:** Adapting resident language, honorifics, and culturally sensitive care practices.
5. **Accessibility Enhancements:** High-contrast theme, keyboard-only voice shortcuts, and screen-reader live-region tuning.
