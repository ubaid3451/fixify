# System Architecture — Fixify
### AI Service Orchestrator for Informal Economy (Hackathon Challenge 2)

---

## 1. Project Identity

**App Name:** Fixify *(Khidmat = "Service" in Urdu)*
**Platform:** Mobile App (React Native / Expo) — **Mandatory**
**Backend:** FastAPI (Python) on a lightweight cloud instance
**Orchestration Core:** Google Antigravity (Gemini 3.1 Pro agents)
**LLM Support:** Gemini 3.1 Pro (primary), Claude Sonnet 4.6 (fallback via Antigravity)

---

## 2. High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    MOBILE APP (React Native)                     │
│  Chat UI · Provider Cards · Booking Screen · Status Tracker     │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTPS / REST
┌────────────────────────▼────────────────────────────────────────┐
│                     API GATEWAY (FastAPI)                        │
│  /request  /providers  /book  /status  /feedback  /dispute      │
└───────┬───────────────────────────┬─────────────────────────────┘
        │                           │
┌───────▼──────────┐   ┌────────────▼────────────────────────────┐
│  Google          │   │         CORE DATA LAYER                  │
│  Antigravity     │   │  Mock Provider DB (JSON/SQLite)          │
│  Agent Manager   │   │  Booking Store (SQLite)                  │
│                  │   │  Reputation/Rating Cache                 │
│  ┌─────────────┐ │   └─────────────────────────────────────────┘
│  │ Intent      │ │
│  │ Agent       │ │   ┌─────────────────────────────────────────┐
│  ├─────────────┤ │   │         EXTERNAL APIs                   │
│  │ Matching    │◄├───►  Google Maps / Places API               │
│  │ Agent       │ │   │  Google Geocoding API                   │
│  ├─────────────┤ │   │  (Mock) SMS/WhatsApp Notification       │
│  │ Pricing     │ │   └─────────────────────────────────────────┘
│  │ Agent       │ │
│  ├─────────────┤ │
│  │ Booking     │ │
│  │ Agent       │ │
│  ├─────────────┤ │
│  │ Follow-Up   │ │
│  │ Agent       │ │
│  ├─────────────┤ │
│  │ Dispute     │ │
│  │ Agent       │ │
│  └─────────────┘ │
└──────────────────┘
```

---

## 3. Layer Breakdown

### 3.1 Mobile App (Frontend)
- Built with **React Native + Expo**
- Single entry point: conversational chat interface in Roman Urdu / Urdu / English
- Renders: provider recommendation cards, booking confirmation, live status, feedback forms
- Communicates exclusively with the FastAPI backend via REST

### 3.2 API Gateway (Backend Server)
- Built with **FastAPI (Python)**
- Stateless REST endpoints; all session state held in SQLite
- Validates inputs, routes to Antigravity, returns structured JSON to mobile app
- Hosts the **Antigravity agent invocation layer** (spawns agents, collects traces)

### 3.3 Google Antigravity Agent Layer
- The **central orchestrator** — all multi-step reasoning flows through here
- Uses **Manager View** to spawn parallel agents per pipeline stage
- Each agent produces **Artifacts** (JSON plans, reasoning traces, booking receipts)
- Agent trace logs are stored and surfaced to the mobile app for transparency

### 3.4 Data Layer
- **Provider Mock Dataset:** 50+ mock providers across Islamabad/Lahore/Karachi sectors (JSON → SQLite)
- **Booking Store:** SQLite table for confirmed, pending, cancelled bookings
- **Reputation Cache:** rolling rating scores updated after each feedback cycle

### 3.5 External APIs
| API | Usage | Fallback |
|-----|-------|---------|
| Google Maps Distance Matrix | Travel time between user & provider | Euclidean distance from coords |
| Google Places API | Provider discovery by category near location | Mock dataset |
| Google Geocoding | Convert text location → lat/lng | Pre-seeded location aliases (G-13, DHA, etc.) |
| (Mock) FCM Push | Booking & reminder notifications | In-app notification store |

---

## 4. Data Flow — End-to-End Request

```
User types: "Mujhe kal subah G-13 mein AC technician chahiye"
     │
     ▼
[Mobile App] ──POST /request──► [FastAPI]
                                     │
                          ┌──────────▼──────────┐
                          │  Antigravity spawns  │
                          │  Intent Agent        │
                          │  • Language detect   │
                          │  • NER extraction    │
                          │  • Confidence score  │
                          └──────────┬──────────┘
                                     │ Structured Intent JSON
                          ┌──────────▼──────────┐
                          │  Antigravity spawns  │
                          │  Matching Agent      │
                          │  • Geocode location  │
                          │  • Query providers   │
                          │  • 6-factor ranking  │
                          └──────────┬──────────┘
                                     │ Ranked Provider List
                          ┌──────────▼──────────┐
                          │  Pricing Agent       │
                          │  • Dynamic quote     │
                          │  • Budget awareness  │
                          └──────────┬──────────┘
                                     │ Quote + Recommendation
                          ┌──────────▼──────────┐
                          │  Booking Agent       │
                          │  • Slot reservation  │
                          │  • Conflict check    │
                          │  • Confirmation msg  │
                          └──────────┬──────────┘
                                     │ Booking Record
                          ┌──────────▼──────────┐
                          │  Follow-Up Agent     │
                          │  • Schedule reminder │
                          │  • En-route update   │
                          │  • Collect feedback  │
                          └──────────┬──────────┘
                                     │
                               [Response JSON]
                                     │
                          [Mobile App renders result]
```

---

## 5. Provider Dataset Schema

```json
{
  "provider_id": "PRV-0042",
  "name": "Ali AC Services",
  "category": ["AC Repair", "AC Installation", "HVAC"],
  "specialization_level": "advanced",
  "location": { "lat": 33.6844, "lng": 73.0479, "area": "G-13, Islamabad" },
  "rating": 4.7,
  "review_count": 134,
  "reviews_last_30_days": 12,
  "on_time_score": 0.91,
  "cancellation_rate": 0.04,
  "base_rate_pkr": 1500,
  "availability": {
    "monday": ["08:00-12:00", "14:00-18:00"],
    "tuesday": ["08:00-12:00"]
  },
  "capacity_per_day": 3,
  "languages": ["Urdu", "English"],
  "risk_score": 0.08,
  "verified": true
}
```

---

## 6. Booking Record Schema

```json
{
  "booking_id": "BKG-20260514-001",
  "user_id": "USR-XYZ",
  "provider_id": "PRV-0042",
  "service": "AC Repair",
  "slot": "2026-05-15T10:00:00",
  "location": "G-13, Islamabad",
  "status": "confirmed",
  "price_quote_pkr": 2800,
  "price_breakdown": {
    "base_rate": 1500,
    "distance_surcharge": 200,
    "urgency_adjustment": 300,
    "loyalty_discount": -200,
    "total": 1800
  },
  "confirmation_sent": true,
  "reminder_scheduled": "2026-05-15T09:00:00",
  "agent_trace_id": "AGT-TRACE-8812"
}
```

---

## 7. Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| FastAPI over Node | Python ecosystem aligns with Antigravity agent scripting and ML libs |
| SQLite over Postgres | Zero-config for hackathon; swap-ready for production |
| React Native + Expo | Single codebase, fast iteration, real device testing in 5 days |
| Mock dataset (50+ providers) | Maps API has quota limits; mock ensures reliable demo |
| Antigravity Plan Mode for matching | Forces reasoning artifact before action — auditable |
| Parallel agents for pricing + matching | Demonstrates Antigravity's Manager View multi-agent capability |

---

## 8. Scalability Notes

- 10x: Replace SQLite with PostgreSQL, add Redis queue for agent jobs
- 100x: Deploy FastAPI on Cloud Run, shard provider DB by city, use Pub/Sub for follow-up events
- Latency estimate: Intent + Matching pipeline ~3–6 seconds end-to-end (Gemini 3.1 Pro with tool calls)
- Cost estimate per request: ~$0.002–0.006 using Gemini 3 Flash for intent, Pro for matching

---

## 9. Privacy & Assumptions

- All user data is synthetic / mock — no real personal information stored
- Location access is user-granted at runtime (Expo Location API)
- Provider phone numbers in mock DB are fictional
- No payment gateway integration — price is quoted only, not charged
