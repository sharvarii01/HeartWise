# HEARTWISE — Deployment Guide

Heartwise splits cleanly into two deployable services:
- **Frontend (`client/`):** Static Vite + React + TypeScript build (deploy to Vercel, Netlify, or Cloudflare Pages).
- **Backend (`server/`):** Node.js + Express API (deploy to Render, Railway, Fly.io, or Cloud Run).

---

## 1. Deploy the Backend API (`server/`)

### Recommended: Render or Railway
1. Push the repository to GitHub (confirm `server/.env` is **not** committed — it is listed in `.gitignore`).
2. Create a new **Web Service** pointing to the `server` directory:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Set environment variables in the platform dashboard:
   - `PORT`: (leave default provided by host, or `5000`)
   - `CLIENT_ORIGIN`: Your deployed frontend URL (e.g., `https://heartwise.vercel.app`)
   - `GEMINI_API_KEY`: Your secret Google Gemini API key (keep **server-side only**)
   - `GEMINI_MODEL`: `gemini-2.5-flash`
   - `MONGODB_URI`: *(Optional)* MongoDB Atlas connection string for opt-in anonymized summaries
4. Deploy and verify `https://<your-backend-url>/api/health` returns `"status": "ok"`.

---

## 2. Deploy the Frontend (`client/`)

### Recommended: Vercel or Netlify
1. Import the same GitHub repository:
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
2. Add environment variable:
   - `VITE_API_BASE`: `https://<your-backend-url>/api`
3. Deploy the frontend.
4. Copy the live frontend URL back into the backend's `CLIENT_ORIGIN` variable so CORS allows requests cleanly.

> **Important:** Never add `GEMINI_API_KEY` as a `VITE_*` variable—any `VITE_*` value is bundled into public browser code.

---

## 3. Optional MongoDB Atlas Setup

1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write access and allow your backend host's outbound IPs (or restrict appropriately).
3. Set `MONGODB_URI` in your backend environment.
4. Heartwise will only store anonymized session summary scores when a learner explicitly clicks **Save Summary**—raw voice recordings and transcripts are never stored.

---

## 4. Production Checklist

- [ ] HTTPS enabled on both frontend and backend (required by browsers for Web Speech microphone access).
- [ ] `GEMINI_API_KEY` set strictly on the backend (verify `/api/health` reports `"mode": "gemini"`).
- [ ] `CLIENT_ORIGIN` matches the exact production frontend origin (no wildcard `*`).
- [ ] Tested all three core journeys: empathetic conversation, forceful/rushing refusal, and distress-pause escalation.
- [ ] Verified Chrome/Edge voice input and text-input fallback on non-Chromium browsers.
