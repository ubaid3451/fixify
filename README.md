# Fixify — Agentic AI Service Orchestrator for Pakistan's Informal Economy
### Google Antigravity · Multi-Agent Control Plane · React Native (Expo) · FastAPI

Fixify is a state-of-the-art **Agentic AI Service Orchestrator** tailored for Pakistan's informal service sector. By utilizing a **7-agent autonomous pipeline** powered by Google Gemini and Google Antigravity control principles, Fixify matches clients submitting raw multilingual text or voice (Roman Urdu, Urdu, or English) with highly specialized local service providers (AC technicians, plumbers, electricians, mechanics, etc.).

Unlike traditional matching systems, every phase of the service lifecycle — from intent classification and multi-factor ranking to dynamic pricing quotes, slot conflict resolution, simulated en-route tracking, feedback processing, and dispute handling — is driven by independent, traceable AI agents.

---

## 1. Monorepo Structure

```
/
├── Fixify-app/          # Mobile Frontend (React Native + Expo Router)
├── Fixify-server/       # REST Backend (FastAPI, SQLite Database & Seeding)
├── Fixify-agents/       # Agentic Layer (Google Antigravity Pipelines & Traces)
└── docs/                   # Architectural Spec, Specs & Dev Sprint Plans
```

---

## 2. Global System Architecture

```
         [ Expo Mobile App ]
                 │
                 │ HTTP REST (JSON)
                 ▼
         [ FastAPI Server ] ───→ [ SQLite DB (Fixify.db) ]
                 │
                 │ Python Orchestrator Execution
                 ▼
      [ Google Antigravity Control Plane ]
                 │
        ┌────────┼────────┬────────┐
        ▼        ▼        ▼        ▼
     AGT-01   AGT-02   AGT-03   AGT-04 ... AGT-07
     Intent  Matching  Pricing  Booking    Fallback
        │
        ▼
   /traces/*.json (Execution Footprints for Judges)
```

---

## 3. Quick Start & Execution Guide

Ensure you have your environment variables configured before running the system.

### Step 1: Run the Backend Server
Initialize the FastAPI server. On first run, it will automatically create SQLite tables and seed **50+ mock service providers** across Islamabad areas (G-13, G-11, F-10, G-9):

```powershell
cd Fixify-server
# Activate your python virtual environment
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

# Start the development server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
*   **API Docs**: Accessible locally at `http://localhost:8000/docs`
*   **Health Status Check**: `http://localhost:8000/health`

### Step 2: Configure & Test the Agent Pipeline
Ensure your Gemini API key is configured. You can test the end-to-end multi-agent pipeline from the command line:

```powershell
cd Fixify-agents
pip install -r requirements.txt

# Run the standalone orchestrator pipeline
python orchestrator.py "AC bilkul kaam nahi kar raha, kal subah G-13 mein technician chahiye, budget zyada nahi hai"
```
*   Each run writes a detailed JSON trace file directly to `Fixify-agents/traces/`.
*   Refer to the [Agent Trace Guide](file:///e:/Projects/Mobile%20App/Fixify-agents/AGENT_TRACE_GUIDE.md) to inspect trace schemas.

### Step 3: Run the Mobile Frontend
Launch the React Native app. Ensure your laptop's local IP address is configured in `Fixify-app/.env` so that a physical testing device can communicate with your backend server:

```powershell
cd Fixify-app
npm install

# Start the Expo developer client
npx expo start
```
*   Press `a` to load on an Android emulator or `i` for iOS.
*   Scan the QR code with **Expo Go** on a physical device on the same local network for full physical device validation.

---

## 4. Multi-Agent Control Plane Overview

| Agent ID | Agent Name | Primary Responsibility | Deciding Mode |
| :--- | :--- | :--- | :--- |
| `AGT-01` | **Intent Agent** | Classifies code-switched text/voice inputs. Extracts location, urgency, and budget. | Plan Mode |
| `AGT-02` | **Matching Agent** | Ranks available providers using a weighted 8-factor formula. Writes reasoning strings. | Plan Mode |
| `AGT-03` | **Pricing Agent** | Computes complex quote breakdowns including base, distance, and urgency adjustments. | Fast Mode |
| `AGT-04` | **Booking Agent** | Handles slot conflict locking, calendar checks, and generates confirmation receipts. | Plan Mode |
| `AGT-05` | **Follow-Up Agent** | Driving background status schedules, ETA estimates, and en-route log updates. | Fast Mode (Async) |
| `AGT-06` | **Dispute Agent** | Manages complaints (no-shows, overcharges), updates cancellation rates, flags ratings. | Plan Mode |
| `AGT-07` | **Fallback Agent** | Activates on Maps API timeouts, coordinate fallbacks, and low-confidence clarifications. | Fast Mode |

---

## 5. Stress-Test Scenario Validation

We have pre-loaded representative execution logs in `Fixify-agents/traces/` to demonstrate the control plane's autonomous error-handling:

1.  **Low Intent Confidence (`low_confidence_language`)**: If the user submits ambiguous input yielding a confidence score below `0.75`, `AGT-01` populates `clarifying_question` and `AGT-07` redirects the flow to clarify the parameters.
2.  **No Providers Available (`no_providers`)**: If no local providers are found in the area, `AGT-07` expands the search radius by `5km` increments, checks adjacent time slots, or suggests similar categories.
3.  **Post-Confirm Cancellations & Disputes**: If a provider fails to show up, `AGT-06` auto-cancels the booking, adjusts the provider's `cancellation_rate` by `+0.1` inside the database, triggers re-matching, and issues a credit adjustment.
