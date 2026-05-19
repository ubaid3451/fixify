# Integration Guide — Connecting Everything
### Fixify: App · Agents · APIs · Running It End-to-End

---

## 1. Overview

This document is the **wiring guide** — how the mobile app, Antigravity agent layer, FastAPI server, and external APIs connect and run together as a single system.

```
[Expo Mobile App]
       │
       │ HTTP REST (JSON)
       ▼
[FastAPI Server]  ←──→  [SQLite DB]
       │
       │ Python SDK calls
       ▼
[Google Antigravity]
       │
       ├──→ [Gemini 3.1 Pro] (NLP, reasoning)
       ├──→ [Google Maps Distance Matrix API]
       ├──→ [Google Places API]
       └──→ [Google Geocoding API]
```

---

## 2. What Each Role Owns

| Role | Owns | Output |
|------|------|--------|
| **Frontend Dev** | React Native app, all screens, navigation, UI components | `Fixify-app/` Expo project |
| **Agentic Dev** | Antigravity agent workspace, all 7 agents, prompts, scoring logic, trace logging | `Fixify-agents/` Python package + Antigravity workspace |
| **Backend Dev** | FastAPI server, SQLite schema, provider dataset, API routing, scheduler | `Fixify-server/` FastAPI project |

---

## 3. API Keys & Where to Get Them

### 3.1 Google APIs (Backend Dev gets these)

| API | Where to Get | Env Variable |
|-----|-------------|--------------|
| Maps Distance Matrix | [console.cloud.google.com](https://console.cloud.google.com) → APIs & Services → Enable "Distance Matrix API" | `GOOGLE_MAPS_KEY` |
| Places API | Same console → Enable "Places API" | `GOOGLE_PLACES_KEY` |
| Geocoding API | Same console → Enable "Geocoding API" | `GOOGLE_GEOCODING_KEY` |

**Steps:**
1. Create a new Google Cloud project named `Fixify-Hackathon`
2. Go to **APIs & Services → Library**
3. Enable: Maps Distance Matrix API, Places API (New), Geocoding API
4. Go to **APIs & Services → Credentials → Create API Key**
5. Restrict key to above 3 APIs for security
6. Copy key into `.env` file (see section 4)

> **Hackathon tip:** All three APIs have a free $200/month credit — more than enough for demo usage. Distance Matrix: first 100 elements/day free.

### 3.2 Google Antigravity (Agentic Dev gets this)

1. Download Antigravity from [antigravity.google/download](https://antigravity.google/download)
2. Sign in with **personal Gmail account** (required — Workspace accounts not supported in preview)
3. Select **Gemini 3.1 Pro** as default model
4. Create a new workspace: `Fixify-Agents`
5. Antigravity does not require a separate API key — authentication is via Google account

> **Note:** For server-side invocation of Antigravity agents (automated pipeline), use the Antigravity CLI / API exposed on `localhost` while Antigravity is running. See section 6.

### 3.3 Gemini API (Fallback — Agentic Dev)

If direct Antigravity CLI integration is blocked, use the Gemini API directly as fallback:
1. Go to [aistudio.google.com](https://aistudio.google.com) → Get API Key
2. Add to `.env` as `GEMINI_API_KEY`
3. The agents can call Gemini directly via `google-generativeai` Python SDK

---

## 4. Environment Setup

### 4.1 Root `.env` file (Backend Dev manages, share with team via secure channel)

```env
# Google APIs
GOOGLE_MAPS_KEY=AIza...
GOOGLE_PLACES_KEY=AIza...
GOOGLE_GEOCODING_KEY=AIza...

# Gemini (fallback)
GEMINI_API_KEY=AIza...

# Server config
SERVER_HOST=0.0.0.0
SERVER_PORT=8000
DATABASE_URL=sqlite:///./Fixify.db

# Mobile App (set in app.config.js)
EXPO_PUBLIC_API_BASE_URL=http://<your-laptop-ip>:8000
```

### 4.2 Mobile App `.env` / `app.config.js`

```js
// app.config.js
export default {
  extra: {
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL || "http://192.168.1.x:8000",
  }
};
```

> **Important:** When testing on a physical device via Expo Go, use your **laptop's local IP address** (not `localhost`). Find it with `ipconfig` (Windows) or `ifconfig` (Mac).

---

## 5. Project Structure

```
Fixify/
├── Fixify-app/          ← Frontend Dev
│   ├── src/
│   │   ├── screens/
│   │   ├── components/
│   │   ├── navigation/
│   │   ├── services/api.ts  ← API calls to FastAPI
│   │   ├── theme/           ← Colors, typography, spacing tokens
│   │   └── locales/
│   ├── app.config.js
│   ├── package.json
│   └── .env
│
├── Fixify-server/        ← Backend Dev
│   ├── main.py              ← FastAPI app entry point
│   ├── routers/
│   │   ├── request.py
│   │   ├── providers.py
│   │   ├── booking.py
│   │   ├── status.py
│   │   └── dispute.py
│   ├── db/
│   │   ├── models.py
│   │   ├── database.py
│   │   └── seed_providers.py  ← Seeds 50+ mock providers
│   ├── scheduler/
│   │   └── followup.py      ← APScheduler jobs
│   ├── requirements.txt
│   └── .env
│
└── Fixify-agents/        ← Agentic Dev
    ├── agents/
    │   ├── intent_agent.py
    │   ├── matching_agent.py
    │   ├── pricing_agent.py
    │   ├── booking_agent.py
    │   ├── followup_agent.py
    │   ├── dispute_agent.py
    │   └── fallback_agent.py
    ├── prompts/
    │   ├── intent_prompt.txt
    │   ├── matching_prompt.txt
    │   └── ...
    ├── orchestrator.py      ← Main pipeline runner
    ├── tools/
    │   ├── maps_tool.py
    │   ├── places_tool.py
    │   └── geocoding_tool.py
    ├── traces/              ← Agent artifact logs (JSON files)
    └── requirements.txt
```

---

## 6. Running the System

### Step 1: Backend Server (Backend Dev)

```bash
cd Fixify-server
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Seed the database with mock providers
python db/seed_providers.py

# Start the server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Server is now live at `http://localhost:8000`. API docs at `http://localhost:8000/docs`.

---

### Step 2: Antigravity Agents (Agentic Dev)

**Option A — Antigravity IDE (for demos & trace generation):**
1. Open Antigravity IDE → Open Folder → `Fixify-agents/`
2. In Manager View, agents can be triggered manually for demo
3. Traces appear as Artifacts in the Agent Panel

**Option B — CLI/API bridge (for automated pipeline):**
```bash
cd Fixify-agents
pip install -r requirements.txt

# Test individual agent
python agents/intent_agent.py --input "AC technician chahiye G-13 mein kal"

# Run full pipeline
python orchestrator.py --input "AC technician chahiye G-13 mein kal"
```

**Option C — Direct Gemini API fallback (no Antigravity IDE needed):**
```bash
# Set GEMINI_API_KEY in .env
# orchestrator.py auto-falls back to direct Gemini calls
# All artifacts still generated and saved to /traces/
```

The FastAPI server calls the orchestrator:
```python
# In routers/request.py
from Fixify_agents.orchestrator import run_pipeline

@app.post("/request")
async def handle_request(body: RequestBody):
    result = await run_pipeline(body.user_input, body.user_id)
    return result
```

---

### Step 3: Mobile App (Frontend Dev)

```bash
cd Fixify-app
npm install
npx expo start
```

- Scan QR code with **Expo Go** (iOS/Android)
- Or press `a` for Android emulator / `i` for iOS simulator
- Update `EXPO_PUBLIC_API_BASE_URL` in `.env` to point to your laptop's IP

---

## 7. API Contract (Frontend ↔ Backend)

### POST `/request`
```json
// Request
{ "user_input": "AC technician chahiye G-13 mein kal", "user_id": "USR-001" }

// Response
{
  "intent": { "service_type": "AC Repair", "location": "G-13", "time": "tomorrow morning", ... },
  "providers": [
    {
      "provider_id": "PRV-0042",
      "name": "Ali AC Services",
      "distance_km": 2.1,
      "travel_time_min": 8,
      "rating": 4.7,
      "available_slot": "10:00 AM",
      "match_score": 0.87,
      "reasoning": "Ranked #1 for high reliability and AC specialization",
      "quote_pkr": 1800,
      "quote_breakdown": { "base_rate": 1500, "distance": 200, "urgency": 300, "discount": -200 }
    }
  ],
  "agent_trace_id": "AGT-TRACE-8812",
  "confidence_score": 0.91
}
```

### POST `/book`
```json
// Request
{ "provider_id": "PRV-0042", "slot": "2026-05-15T10:00:00", "user_id": "USR-001", "quote_pkr": 1800 }

// Response
{ "booking_id": "BKG-20260514-001", "status": "confirmed", "receipt": { ... }, "reminder_time": "2026-05-15T09:00:00" }
```

### GET `/status/{booking_id}`
```json
{ "booking_id": "BKG-20260514-001", "status": "en_route", "updates": [...], "provider_eta_min": 5 }
```

### POST `/feedback`
```json
// Request
{ "booking_id": "BKG-20260514-001", "rating": 5, "comment": "Very professional" }
// Response
{ "success": true, "provider_new_rating": 4.75 }
```

### POST `/dispute`
```json
// Request
{ "booking_id": "BKG-20260514-001", "dispute_type": "price_disagreement", "details": "..." }
// Response
{ "dispute_id": "DSP-001", "status": "under_review", "resolution": "Refund of 200 PKR issued" }
```

---

## 8. Integration Checklist

### Day 3 Integration Checkpoint
- [ ] FastAPI server running locally, `/docs` accessible
- [ ] `seed_providers.py` ran — 50 mock providers in DB
- [ ] Antigravity workspace open with `intent_agent.py` tested manually
- [ ] Mobile app can reach server at correct IP (test with `/health` endpoint)
- [ ] `POST /request` returns valid JSON with at least 1 provider
- [ ] Theme tokens imported in app, no hardcoded colors

### Day 4 Integration Checkpoint
- [ ] Full booking flow works end-to-end (input → provider → book → receipt)
- [ ] Agent trace visible in app (Agent Reasoning Banner)
- [ ] Feedback screen posts to `/feedback` and shows updated rating
- [ ] One stress-test scenario demonstrated (e.g., no providers → fallback)

### Day 5 Demo Readiness
- [ ] Demo script rehearsed: Roman Urdu input → full flow → dispute
- [ ] Agent trace/logs exported as JSON for judges
- [ ] All hardcoded test data replaced with seeded mock data
- [ ] App runs on physical device (not just emulator)

---

## 9. Troubleshooting Quick Reference

| Problem | Fix |
|---------|-----|
| App can't reach server | Use laptop IP, not `localhost`. Check firewall. |
| Maps API key errors | Verify API is enabled in GCP console for the right project |
| Antigravity agent timeout | Switch to Gemini API fallback (`USE_GEMINI_FALLBACK=true` in .env) |
| SQLite locked error | Only one writer at a time — check for zombie server processes |
| Expo QR not scanning | Ensure phone and laptop on same WiFi network |
| Provider list empty | Re-run `seed_providers.py` |
