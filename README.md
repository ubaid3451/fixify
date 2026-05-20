# Fixify — Agentic AI Service Orchestrator for Pakistan's Informal Economy
### Google Antigravity · Multi-Agent Control Plane · React Native (Expo) · FastAPI · SQLite

Fixify is a state-of-the-art **Agentic AI Service Orchestrator** designed for Pakistan's informal service sector. By utilizing a **7-agent autonomous pipeline** orchestrated via Google Antigravity and Gemini Pro, Fixify matches client requests submitted in Roman Urdu, Urdu, or English (and code-switched mixtures) with specialized local service providers (AC technicians, plumbers, electricians, tutors, etc.).

Every phase of the service lifecycle — from intent parsing and multi-factor ranking to dynamic pricing, booking slot resolution, simulated en-route tracking, feedback processing, and dispute handling — is driven by independent, traceable AI agents.

---

## 1. Monorepo Structure

```
/
├── khidmatai-app/          # Mobile Frontend (React Native + Expo Router)
├── khidmatai-server/       # REST Backend (FastAPI, SQLite Database & Seeding)
├── khidmatai-agents/       # Agentic Layer (Google Antigravity Pipelines & Traces)
├── docs/                   # Architectural Spec, Specs & Dev Sprint Plans
└── antigravity_traces_and_logs.zip # Compressed development artifacts & trace logs
```

---

## 2. Architecture & Design

### Frontend (Mobile App)
- **Framework**: React Native + Expo (using Expo Router for file-based routing).
- **Styling**: Vanilla React Native styles implementing the design system (theme tokens, dark mode/light mode, custom fonts, rounded corners).
- **Map & Platform Splitting**: 
  - Resolves standard native package import crashes on web browsers by splitting the map component into platform-specific wrappers.
  - Native builds compile with standard `react-native-maps`.
  - Web builds compile with a simulated **High-Tech HUD Web dashboard** (`LiveMap.web.tsx`) featuring animated vector paths, GPS coordinate lists, and pulsing status cards.
- **State Store**: Managed locally using a persistent store with automatic `window.localStorage` fallback when loaded in web browsers to avoid AsyncStorage warnings.

### Backend (Server)
- **Framework**: FastAPI (Python 3.10+).
- **Database**: SQLite (configured with standard tables and automatic database seeding of 50+ mock service providers located in major sectors like G-13, G-11, F-10, G-9).
- **Status Simulator**: An active background/time-based status progression simulator that updates booking states dynamically over elapsed seconds (`pending` ➔ `en_route` ➔ `accepted` ➔ `completed`) so that the frontend can demonstrate polling updates end-to-end.

---

## 3. Mock & Real APIs Used

1. **Google Maps Distance Matrix & Geocoding APIs**: Used to calculate real-world provider distances, road travel times, and convert local Pakistani sector names to latitude/longitude coordinates.
2. **FastAPI Endpoints (Contract Aligned)**:
   - `POST /request/submit`: Takes customer query text, runs the translation/intent agent, and returns parsed location, urgency, and category.
   - `POST /booking/create`: Runs the Matching and Booking Agents to select the best provider and lock the slot.
   - `GET /booking/status/{booking_id}`: Simulates real-time provider movement, status updates, and dynamic ETAs.
   - `POST /dispute/submit`: Submits complaints to the Dispute Agent, updating provider ratings or issuing suspensions.
   - `GET /providers/{provider_id}`: Inspects rating profiles, suspension status, and base configurations.

---

## 4. Multi-Agent Control Plane Overview

Fixify runs 7 distinct agents to manage the orchestration workflow. Each agent outputs its `confidence_score` and `reasoning` and logs trace footprints:

| Agent ID | Agent Name | Primary Responsibility | Deciding Mode |
| :--- | :--- | :--- | :--- |
| `AGT-01` | **Intent Agent** | Classifies code-switched Roman Urdu/English text. Extracts category, sector, urgency, and budget. | Plan Mode |
| `AGT-02` | **Matching Agent** | Ranks providers using a weighted 8-factor score (distance, availability, rating, fee, etc.). | Plan Mode |
| `AGT-03` | **Pricing Agent** | Computes itemized pricing quotes (base visit fee + distance surcharge + urgency surge). | Fast Mode |
| `AGT-04` | **Booking Agent** | Validates calendar slots, prevents double bookings, and creates booking records. | Plan Mode |
| `AGT-05` | **Follow-Up Agent** | Estimates real-time ETAs and manages step-by-step en-route status updates. | Fast Mode (Async) |
| `AGT-06` | **Dispute Agent** | Reviews no-shows/cancellations, dynamically adjusts ratings, and auto-suspends poor performers. | Plan Mode |
| `AGT-07` | **Fallback Agent** | Triggers recovery when APIs fail, expanding search radii or prompting clarifying questions. | Fast Mode |

---

## 5. Main Fixes & Enhancements Implemented

### Web Map Compilation Crash Fixed
- Isolated native maps imports to prevent web bundle packaging failures. Created an interactive, animated vector-HUD layout for browsers (`LiveMap.web.tsx`) that reflects real-time coordinates, job descriptions, and status checks.

### SafeStorage Web Support
- Bypassed AsyncStorage crashes on web by writing a fallback router in `services/store.ts` that detects environment flags and swaps to `window.localStorage` seamlessly.

### Provider settings Visit Fee Configuration
- Added an editable Service Fee field under Settings. Providers can input their base visit rate, which validates and updates the global store in real time, influencing the pricing agent's estimates.

### Provider Booking Navigation
- Corrected route mismatches in `dashboard/[role].tsx` to seamlessly navigate to the booking history tabs and settings screens.

### Android Application Startup Crash Resolved
- Fixed a fatal `ClassNotFoundException` on Android devices. Corrected component configurations inside `AndroidManifest.xml` to refer to fully qualified Kotlin classes (`com.Fixify.app.MainApplication` and `com.Fixify.app.MainActivity`) instead of the default relative paths.

---

## 6. Execution Instructions

### Run the Backend Server
```powershell
cd khidmatai-server
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
- Interactive API Docs: `http://localhost:8000/docs`

### Run the Mobile Client
```powershell
cd khidmatai-app
npm install
npm run android
```
- Ensure your physical test device is connected via ADB to install and run the APK automatically.
