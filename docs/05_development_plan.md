# 5-Day Development Plan — Fixify
### 3 Roles · Parallel Tracks · Hackathon Sprint

---

## Team Roles

| # | Role | Short Name | Owns |
|---|------|-----------|------|
| 1 | **Frontend Developer** | FE | React Native mobile app, all screens, UI components, navigation, theming |
| 2 | **Agentic Workflow Developer** | AW | All Antigravity agents, orchestration pipeline, prompts, scoring logic, trace logging |
| 3 | **Backend Developer** | BE | FastAPI server, SQLite database, provider dataset, API routing, scheduler, external API integrations |

---

## Sprint Rules

- **Daily sync:** 15-minute standup each morning — blockers only, no deep dives
- **Shared repo:** Single Git monorepo with folders `app/`, `server/`, `agents/`
- **API contract:** Locked by end of Day 1 — BE provides mock responses immediately so FE and AW don't block
- **Demo data:** BE seeds 50+ mock providers on Day 1 so everyone has realistic data
- **No perfectionism:** Working > polished. Get the happy path first, edge cases second.

---

## Day 1 — Foundation & Contracts
### Goal: Everyone has something running by end of day

### FE — Frontend Developer
**Morning**
- [ ] Initialize Expo project: `npx create-expo-app Fixify-app --template`
- [ ] Install dependencies: `expo-router`, `@shopify/restyle`, `react-native-reanimated`, `phosphor-react-native`, `@expo-google-fonts/sora`, `@expo-google-fonts/plus-jakarta-sans`
- [ ] Set up theme file: implement all color tokens (dark + light), typography scale, spacing system from UI spec
- [ ] Create `ThemeProvider` wrapper with `useColorScheme` hook

**Afternoon**
- [ ] Build Home/Chat screen (static, no API yet) — input field, quick category grid, ambient animation placeholder
- [ ] Set up navigation skeleton: `expo-router` file-based routes for all 10 screens (empty screens with correct names)
- [ ] Implement dark/light theme toggle with cross-fade animation
- [ ] Create `api.ts` service file with typed functions matching agreed API contract — returns mock data for now

**End of Day Deliverable:** App launches on device, Home screen renders correctly in both themes

---

### AW — Agentic Workflow Developer
**Morning**
- [ ] Install Antigravity IDE, sign in with Gmail, create workspace `Fixify-Agents`
- [ ] Create Python project `Fixify-agents/` with `requirements.txt`
- [ ] Install: `google-generativeai`, `python-dotenv`, `httpx`, `pydantic`
- [ ] Set up `.env` with `GEMINI_API_KEY` (from AI Studio as fallback)
- [ ] Write `Intent Agent` system prompt (see Workflow Spec §6.2)

**Afternoon**
- [ ] Implement `intent_agent.py` — call Gemini 3.1 Pro with system prompt, parse JSON output
- [ ] Test with 5 inputs: English, Roman Urdu, misspelled, urgent, budget-sensitive
- [ ] Log artifact to `traces/` folder as JSON
- [ ] Document accepted input/output JSON contract for `orchestrator.py`

**End of Day Deliverable:** Intent agent correctly parses all 5 test inputs, artifacts saved

---

### BE — Backend Developer
**Morning**
- [ ] Initialize FastAPI project: `Fixify-server/`
- [ ] Install: `fastapi`, `uvicorn`, `sqlalchemy`, `pydantic`, `httpx`, `apscheduler`, `python-dotenv`
- [ ] Get Google Cloud API keys: Maps Distance Matrix, Places API, Geocoding (see Integration Guide §3)
- [ ] Design SQLite schema: `providers` table, `bookings` table, `disputes` table

**Afternoon**
- [ ] Write `seed_providers.py` — seed 50+ mock providers across Islamabad areas (G-13, F-10, I-8, DHA, etc.) with realistic attributes
- [ ] Implement all FastAPI route stubs with correct request/response shapes (return mock data)
- [ ] Test: `GET /health` returns 200, `POST /request` returns mock provider list
- [ ] Share Postman collection or curl examples with FE and AW

**End of Day Deliverable:** Server running on port 8000, all routes return mock data, team can test against it

---

## Day 2 — Core Agents & Core UI
### Goal: Happy path working in isolation per role

### FE — Frontend Developer
**Morning**
- [ ] Build Intent Confirmation Screen — shows parsed intent as editable chips (service, location, time)
- [ ] Build Provider List Screen — card components with stagger-in animation, BEST MATCH badge, filter chips

**Afternoon**
- [ ] Build Provider Detail Screen — full provider info, reviews summary, map placeholder
- [ ] Build Pricing & Quote Screen — quote breakdown table, budget-sensitive alternative row
- [ ] Connect all screens with navigation — ensure back stack works correctly
- [ ] Implement skeleton loading states for Provider List and Quote screens

**End of Day Deliverable:** Can navigate from Home → Intent Confirm → Provider List → Quote (all with mock data)

---

### AW — Agentic Workflow Developer
**Morning**
- [ ] Implement `matching_agent.py` with full 8-factor scoring algorithm (see Workflow Spec §7)
- [ ] Write matching agent system prompt
- [ ] Test against mock provider dataset (copy from BE's seeded JSON)

**Afternoon**
- [ ] Implement `pricing_agent.py` with dynamic pricing formula
- [ ] Implement `orchestrator.py` — sequential pipeline: intent → matching → pricing
- [ ] Run full pipeline test: Roman Urdu input → structured output in ~5 seconds
- [ ] Save full trace log for all 3 agents in single `traces/` file

**End of Day Deliverable:** `orchestrator.py --input "..."` returns ranked providers + price quote + full trace

---

### BE — Backend Developer
**Morning**
- [ ] Implement `POST /request` endpoint — calls AW's orchestrator, returns full response
- [ ] Implement `GET /providers` endpoint — filtered by service category and location area
- [ ] Integrate Google Geocoding API — convert location text to lat/lng

**Afternoon**
- [ ] Integrate Google Maps Distance Matrix — calculate travel time for top 10 providers before ranking
- [ ] Implement `POST /book` endpoint — write to SQLite, conflict check, return booking record
- [ ] Set up APScheduler for follow-up jobs (reminder simulation — logs to console for now)

**End of Day Deliverable:** `POST /request` → real Antigravity pipeline → real ranked response. `POST /book` → booking saved in DB

---

## Day 3 — Integration & Booking Flow
### Goal: End-to-end happy path working on device

### FE — Frontend Developer
**Morning**
- [ ] Replace all mock API calls in `api.ts` with real calls to BE server
- [ ] Implement error states and loading states for all screens
- [ ] Build Booking Confirmation Screen — receipt card, Lottie success animation, "Add to Calendar"

**Afternoon**
- [ ] Build Live Status / Tracking Screen — progress stepper, agent update log (from booking status endpoint)
- [ ] Implement Agent Reasoning Banner component (collapsible, amber border, reasoning text)
- [ ] Surface `confidence_score` and `reasoning` from API response in Provider Cards

**End of Day Deliverable:** Full flow works on physical device: type request → see providers → book → see confirmation

---

### AW — Agentic Workflow Developer
**Morning**
- [ ] Implement `booking_agent.py` — slot conflict check, lock, write record, generate receipt JSON
- [ ] Implement `followup_agent.py` — async schedule simulation (print timeline to log)
- [ ] Add all agents to Antigravity Manager View as named tasks (for demo visibility)

**Afternoon**
- [ ] Test full 7-agent pipeline end-to-end
- [ ] Implement Fallback Agent (AGT-07): no-provider scenario, Maps API failure, low-confidence language
- [ ] Verify all artifacts saved with correct schema to `traces/`
- [ ] Record a short Antigravity Manager View screen capture showing parallel agent execution

**End of Day Deliverable:** All 7 agents wired, full pipeline tested, Antigravity Manager View shows parallel agents

---

### BE — Backend Developer
**Morning**
- [ ] Implement `GET /status/{booking_id}` — returns status + simulated update log
- [ ] Implement `POST /feedback` — updates provider rating in DB, returns new score
- [ ] Add CORS middleware for Expo app (`fastapi.middleware.cors`)

**Afternoon**
- [ ] Polish provider seed data — ensure variety: different areas, ratings, availability patterns
- [ ] Add `GET /providers/nearby` endpoint using geocoordinates + radius filter
- [ ] Write integration test: full POST /request → POST /book → GET /status flow

**End of Day Deliverable:** All endpoints implemented and tested, ratings update after feedback

---

## Day 4 — Edge Cases, Polish & Dispute Flow
### Goal: Handle failures gracefully, polish UI, record demo components

### FE — Frontend Developer
**Morning**
- [ ] Build Feedback & Rating Screen — star selector (animated), comment input, submit
- [ ] Build Dispute Flow Modal — dispute type selector, description input, resolution display
- [ ] Add haptic feedback: booking confirmation (success haptic), error states (warning haptic)

**Afternoon**
- [ ] Polish all animations — review card stagger timing, button press scales, screen transitions
- [ ] Implement Settings Screen — theme toggle, language preference
- [ ] Add empty state illustrations for "no providers found" and "no bookings yet"
- [ ] Test on both iOS and Android — fix any platform-specific rendering issues

**End of Day Deliverable:** All screens complete and polished. App feels production-quality.

---

### AW — Agentic Workflow Developer
**Morning**
- [ ] Implement `dispute_agent.py` — full decision tree (no-show, quality, price, blacklist)
- [ ] Test all 6 stress-test scenarios from Workflow Spec §8
- [ ] Generate trace logs for each scenario — save as separate files for judge submission

**Afternoon**
- [ ] Refine agent system prompts for accuracy — test with 10 diverse Roman Urdu inputs
- [ ] Build a simple HTML trace viewer (optional) — reads `traces/*.json`, renders reasoning steps
- [ ] Document all agent prompts in `agents/README.md`
- [ ] Prepare "Antigravity demo" section: 2-minute screen recording of Manager View running pipeline

**End of Day Deliverable:** All edge cases handled, all trace logs generated, Antigravity demo recorded

---

### BE — Backend Developer
**Morning**
- [ ] Implement `POST /dispute` endpoint — routes to dispute agent, stores resolution
- [ ] Implement provider blacklist logic — `is_suspended` flag, filtered out of matching
- [ ] Add request logging middleware — log all incoming requests with timestamps

**Afternoon**
- [ ] Performance check: ensure `POST /request` responds under 8 seconds total
- [ ] Add fallback: if Maps API fails, use coordinate distance formula instead
- [ ] Write `README.md` for server: setup steps, env variables, endpoint docs
- [ ] Export DB schema as SQL file for documentation

**End of Day Deliverable:** Dispute flow works end-to-end. Server handles Maps API failures gracefully.

---

## Day 5 — Demo Prep, Video Recording & Submission
### Goal: Record demo video, finalize docs, submit

### All Roles — Morning (joint)
- [ ] **Full end-to-end demo rehearsal** — run the demo script twice, identify any blockers
- [ ] Fix any critical bugs found in rehearsal
- [ ] Ensure app runs on a clean device install (delete app, reinstall from Expo)

---

### FE — Frontend Developer
**Morning**
- [ ] Final UI pass: check spacing, font rendering, dark/light theme across all screens
- [ ] Remove any `console.log` debug output
- [ ] Ensure Agent Reasoning Banner is visible and readable in demo flow

**Afternoon**
- [ ] Record mobile app screen recording for demo video (device screen capture)
- [ ] Prepare 3–5 screenshots: Home, Provider List, Booking Confirmation, Status, Dispute
- [ ] Submit app folder to shared repo, tag `v1.0-demo`

---

### AW — Agentic Workflow Developer
**Morning**
- [ ] Export final trace logs for judge submission (3 scenarios minimum):
  - Happy path (Roman Urdu input → full booking)
  - Fallback (no providers → expanded search)
  - Dispute (provider no-show → rebooking)
- [ ] Record 2–3 min Antigravity Manager View video showing parallel agents

**Afternoon**
- [ ] Write `AGENT_TRACE_GUIDE.md` — explains how to read the trace logs
- [ ] Final pass on all system prompts — ensure they're clean and well-commented
- [ ] Submit agents folder to shared repo

---

### BE — Backend Developer
**Morning**
- [ ] Final database seed — ensure demo data tells a good story (Ali AC Services looks clearly best)
- [ ] Ensure server is stable for 30+ minute continuous demo run
- [ ] Test all API endpoints one final time with Postman

**Afternoon**
- [ ] Write final `README.md` (root level) — system architecture, setup, assumptions, cost notes, baseline comparison
- [ ] Package everything: zip of full repo + trace logs + screenshots
- [ ] Submit

---

## Demo Script (5 Minutes)

```
[0:00–0:30]  Intro — Problem statement in 30 seconds. Show WhatsApp chaos.
[0:30–1:30]  Type: "AC bilkul kaam nahi kar raha, kal subah G-13 mein technician chahiye, 
             budget zyada nahi hai" — show Intent Agent parsing in real time
[1:30–2:30]  Show Provider List — explain BEST MATCH reasoning banner. 
             Show Matching Agent trace in Antigravity Manager View.
[2:30–3:30]  Tap Confirm — Booking Confirmation screen, receipt, reminder scheduled.
             Show Booking Agent artifact in traces/.
[3:30–4:15]  Advance to Status screen — show en-route simulation, feedback form.
[4:15–5:00]  Trigger dispute scenario (price disagreement) — show Dispute Agent 
             decision + resolution. End with agent trace log summary.
```

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Antigravity rate limits during demo | Medium | High | Test on Day 4, have Gemini API fallback ready |
| Maps API quota exceeded | Low | Medium | Cap to 100 requests, use mock coordinates for remaining |
| Device crashes during demo recording | Low | High | Record twice, keep backup on emulator |
| Agent pipeline > 10s latency | Medium | Medium | Pre-warm agents, show loading skeleton |
| BE/FE integration breaks day before | Medium | High | Lock API contract on Day 1, don't change without team agreement |
