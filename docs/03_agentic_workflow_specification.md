# Agentic Workflow Specification & Design — Fixify
### Google Antigravity · Multi-Agent Pipeline · Gemini 3.1 Pro

---

## 1. Philosophy

Fixify is **not a booking app with a chatbot**. It is an **agentic system** where autonomous agents observe → reason → decide → act → evaluate → adapt. Every stage of the service lifecycle — from understanding a misspelled Roman Urdu request to resolving a price dispute after service completion — is handled by a discrete agent with a traceable reasoning artifact.

Google Antigravity's **Manager View** is the control plane. It spawns, monitors, and coordinates all agents. Each agent produces a structured **Artifact** (JSON plan + reasoning log) before executing any action. The mobile app surfaces these artifacts to build user trust.

---

## 2. Agent Roster

| Agent ID | Name | Responsibility | Antigravity Mode |
|----------|------|----------------|-----------------|
| `AGT-01` | Intent Agent | Parse multilingual input, extract structured intent | Plan Mode |
| `AGT-02` | Matching Agent | Discover and rank providers using 6+ factors | Plan Mode |
| `AGT-03` | Pricing Agent | Generate dynamic price quote with breakdown | Fast Mode |
| `AGT-04` | Booking Agent | Reserve slot, check conflicts, confirm booking | Plan Mode |
| `AGT-05` | Follow-Up Agent | Schedule reminders, simulate en-route updates, collect feedback | Fast Mode (async) |
| `AGT-06` | Dispute Agent | Handle complaints, cancellations, escalations | Plan Mode |
| `AGT-07` | Fallback Agent | Handle edge cases: no providers, API failures, ambiguous input | Fast Mode |

---

## 3. Agent Pipeline — Full Lifecycle

```
USER INPUT
    │
    ▼
┌────────────────────────────────────────────────┐
│  AGT-01: INTENT AGENT                          │
│                                                │
│  Input:  Raw text (any language/script)        │
│  Tools:  Gemini 3.1 Pro (NER + language ID)   │
│                                                │
│  Process:                                      │
│  1. Detect language (Urdu / Roman Urdu / EN)   │
│  2. Transliterate Roman Urdu → normalized EN   │
│  3. Named Entity Recognition:                  │
│     - service_type                             │
│     - location (text)                          │
│     - time_expression                          │
│     - urgency_level                            │
│     - budget_sensitivity                       │
│     - issue_severity                           │
│  4. Compute confidence_score (0.0–1.0)         │
│  5. If confidence < 0.75 → clarify question    │
│                                                │
│  Artifact: intent_plan.json                    │
│  Output:   Structured Intent Object            │
└────────────────────────────┬───────────────────┘
                             │
    ┌────────────────────────▼───────────────────┐
    │  Confidence Check                          │
    │  < 0.75? → Ask clarifying question to user │
    │  ≥ 0.75? → Proceed to AGT-02              │
    └────────────────────────┬───────────────────┘
                             │
┌────────────────────────────▼───────────────────┐
│  AGT-02: MATCHING AGENT                        │
│                                                │
│  Input:  Structured Intent Object              │
│  Tools:  Google Maps Distance Matrix API       │
│          Google Places API (or mock dataset)   │
│          Google Geocoding API                  │
│                                                │
│  Process:                                      │
│  1. Geocode location text → lat/lng            │
│  2. Query provider dataset by service category │
│  3. Filter by:                                 │
│     - Time availability (slot match)           │
│     - Not double-booked                        │
│     - Verified = true                          │
│  4. Score each provider on 8 factors:          │
│     a. travel_time_score (Maps API)            │
│     b. availability_score                      │
│     c. rating_score (weighted recent)          │
│     d. specialization_match_score              │
│     e. on_time_score                           │
│     f. cancellation_risk_score (inverted)      │
│     g. price_fit_score (vs budget sensitivity) │
│     h. capacity_score                          │
│  5. Weighted sum → final_match_score           │
│  6. Generate plain-English reasoning string    │
│     per provider                               │
│                                                │
│  Artifact: matching_plan.json                  │
│  Output:   Ranked Provider List (top 3)        │
└────────────────────────────┬───────────────────┘
                             │
    ┌────────────────────────▼───────────────────┐  ← Parallel spawn
    │  AGT-03: PRICING AGENT                     │
    │                                            │
    │  Input:  Best provider + intent object     │
    │  Tools:  Internal pricing formula          │
    │                                            │
    │  Formula:                                  │
    │  price = base_rate                         │
    │        + distance_surcharge                │
    │        + urgency_adjustment                │
    │        + complexity_fee                    │
    │        - loyalty_discount                  │
    │        × demand_multiplier (0.9–1.4)       │
    │                                            │
    │  If budget_sensitivity = high:             │
    │    → Surface cheapest viable alternative   │
    │    → Offer phased service option           │
    │                                            │
    │  Artifact: pricing_plan.json               │
    │  Output:   Quote Object with breakdown     │
    └────────────────────────┬───────────────────┘
                             │
                    [User sees recommendation + quote]
                    [User taps "Confirm Booking"]
                             │
┌────────────────────────────▼───────────────────┐
│  AGT-04: BOOKING AGENT                         │
│                                                │
│  Input:  Provider ID + slot + user ID + quote  │
│  Tools:  SQLite booking store                  │
│          Calendar conflict checker             │
│          (Mock) Notification dispatcher        │
│                                                │
│  Process:                                      │
│  1. Lock slot (optimistic lock → check again)  │
│  2. Detect conflict: same provider, same time  │
│  3. If conflict → suggest next available slot  │
│  4. Write booking record to DB                 │
│  5. Generate booking_id, receipt JSON          │
│  6. Dispatch confirmation (mock SMS/WhatsApp)  │
│  7. Dispatch provider notification             │
│  8. Update provider capacity_per_day -= 1      │
│                                                │
│  Artifact: booking_confirmation.json           │
│  Output:   Booking Record + Receipt            │
└────────────────────────────┬───────────────────┘
                             │
┌────────────────────────────▼───────────────────┐
│  AGT-05: FOLLOW-UP AGENT (Async)               │
│                                                │
│  Input:  Booking Record                        │
│  Tools:  Internal scheduler (APScheduler)      │
│          (Mock) Push notification              │
│                                                │
│  Timeline:                                     │
│  T-1hr   → Reminder push to user              │
│  T-0     → "Provider is on the way" update    │
│  T+0     → Service started simulation         │
│  T+done  → "Service complete" push            │
│  T+done  → Feedback request sent              │
│  Feedback → Update provider rating            │
│           → Update reputation cache           │
│           → Log future matching impact        │
│                                                │
│  Artifact: followup_log.json                   │
│  Output:   Status updates + rating delta       │
└────────────────────────────────────────────────┘
```

---

## 4. Dispute & Edge-Case Agent

```
Trigger conditions:
  - User reports no-show
  - User disputes price post-service
  - Quality complaint submitted
  - Provider cancels after confirmation

┌───────────────────────────────────────────────────┐
│  AGT-06: DISPUTE AGENT                            │
│                                                   │
│  Decision Tree:                                   │
│                                                   │
│  Provider no-show                                 │
│    → Auto-cancel booking                          │
│    → AGT-02 re-runs → find next provider         │
│    → Notify user + new provider                   │
│    → Flag provider (cancellation_rate += 0.1)    │
│                                                   │
│  Quality complaint                                │
│    → Collect evidence (photo placeholder)         │
│    → Check service checklist completion           │
│    → If valid: issue partial refund (mock)        │
│    → Adjust provider rating                       │
│                                                   │
│  Price disagreement                               │
│    → Compare charged vs quoted                    │
│    → If overcharged > 15%: flag + escalate        │
│    → Offer compensation credit (mock)             │
│                                                   │
│  Blacklist threshold                              │
│    → cancellation_rate > 0.3 → suspend provider  │
│    → risk_score > 0.7 → human escalation flag    │
│                                                   │
│  Artifact: dispute_resolution.json                │
└───────────────────────────────────────────────────┘
```

---

## 5. Fallback Agent

```
┌───────────────────────────────────────────────────┐
│  AGT-07: FALLBACK AGENT                           │
│                                                   │
│  Scenario 1: No providers available               │
│    → Expand search radius by 5km increments       │
│    → Check adjacent time slots                    │
│    → Offer waitlist option                        │
│    → Suggest similar category providers           │
│                                                   │
│  Scenario 2: Maps API failure                     │
│    → Fall back to pre-seeded area alias table     │
│    → Use crow-flies distance estimate             │
│    → Flag degraded mode in response               │
│                                                   │
│  Scenario 3: Language confidence < 0.5            │
│    → Ask: "Kya aap [service] chahte hain          │
│             [location] mein [time] par?"           │
│    → Present intent as confirmable chips          │
│    → Await user correction                        │
│                                                   │
│  Scenario 4: Double booking race condition        │
│    → Release lock, re-check all slots             │
│    → Offer next 2 available slots                 │
│    → Preserve user's original preference          │
└───────────────────────────────────────────────────┘
```

---

## 6. Antigravity-Specific Implementation Details

### 6.1 How Antigravity Orchestrates the Pipeline

```python
# Pseudocode — actual implementation in Antigravity workspace

# Step 1: Invoke Antigravity Agent Manager via API
response = antigravity.manager.spawn_agent(
    name="IntentAgent",
    mode="plan",         # Plan Mode: generates artifact before acting
    model="gemini-3.1-pro",
    system_prompt=INTENT_SYSTEM_PROMPT,
    user_input=raw_user_text,
    tools=["gemini_nlp"]
)

# Step 2: Wait for artifact approval (auto-approved in demo mode)
intent_artifact = response.artifact   # structured JSON
trace_log = response.trace            # reasoning steps

# Step 3: Spawn Matching + Pricing agents in parallel (Manager View)
matching_future = antigravity.manager.spawn_agent(
    name="MatchingAgent",
    mode="plan",
    input=intent_artifact,
    tools=["maps_distance_matrix", "places_api", "provider_db"]
)

pricing_future = antigravity.manager.spawn_agent(
    name="PricingAgent",
    mode="fast",
    input=intent_artifact,
    tools=["pricing_formula"]
)

matching_result, pricing_result = await asyncio.gather(
    matching_future, pricing_future
)

# Step 4: Booking Agent — sequential, requires confirmation
booking_result = antigravity.manager.spawn_agent(
    name="BookingAgent",
    mode="plan",
    input={**matching_result, **pricing_result, "user_confirmed": True},
    tools=["booking_db", "notification_mock"]
)

# Step 5: Follow-up Agent — async, non-blocking
antigravity.manager.spawn_agent(
    name="FollowUpAgent",
    mode="fast",
    input=booking_result,
    tools=["scheduler", "notification_mock"],
    async=True
)
```

### 6.2 Agent System Prompts (Abbreviated)

**Intent Agent System Prompt:**
```
You are the Intent Agent for Fixify, a service orchestration system 
for Pakistani informal economy. Your job is to parse multilingual service 
requests in Urdu, Roman Urdu, or English.

Extract and return ONLY a JSON object with these fields:
{
  "service_type": string,
  "location_text": string,
  "time_expression": string,
  "urgency_level": "low|medium|high|emergency",
  "budget_sensitivity": "low|medium|high",
  "issue_severity": "minor|moderate|severe",
  "confidence_score": float (0.0-1.0),
  "detected_language": "urdu|roman_urdu|english|mixed",
  "clarifying_question": string or null
}

If confidence < 0.75, set clarifying_question to a concise Urdu/English question.
Never hallucinate service types. If unsure, set confidence_score accordingly.
```

**Matching Agent System Prompt:**
```
You are the Matching Agent for Fixify. Given a structured intent and 
a list of providers with their attributes, rank providers using these weights:

travel_time:      0.20
availability:     0.20
rating:           0.18
specialization:   0.15
on_time_score:    0.12
cancellation_risk: 0.08
price_fit:        0.05
capacity:         0.02

For each provider, produce:
- final_match_score (0.0-1.0)
- reasoning: 1-2 sentence plain-English explanation of why this provider ranks here

Return top 3 providers as a JSON array, sorted descending by final_match_score.
```

### 6.3 Agent Artifact Format

Every agent writes an artifact to the Antigravity workspace:

```json
{
  "artifact_id": "AGT-01-20260514-0831",
  "agent": "IntentAgent",
  "timestamp": "2026-05-14T08:31:22Z",
  "model": "gemini-3.1-pro",
  "reasoning_steps": [
    "Detected language: Roman Urdu (confidence 0.94)",
    "Transliterated: 'kal subah' → 'tomorrow morning'",
    "Extracted service_type: 'AC Repair'",
    "Extracted location: 'G-13'",
    "Geocoded G-13 → lat: 33.6844, lng: 73.0479",
    "Budget signal: 'zyada nahi hai' → budget_sensitivity: high"
  ],
  "output": { /* structured output JSON */ },
  "confidence_score": 0.91,
  "tools_called": ["gemini_nlp"],
  "duration_ms": 1240
}
```

---

## 7. Matching Scoring Algorithm

```python
def score_provider(provider, intent, travel_time_minutes):
    weights = {
        "travel_time":        0.20,
        "availability":       0.20,
        "rating":             0.18,
        "specialization":     0.15,
        "on_time_score":      0.12,
        "cancellation_risk":  0.08,
        "price_fit":          0.05,
        "capacity":           0.02,
    }

    scores = {
        # Normalize travel time: 0 min = 1.0, 60 min = 0.0
        "travel_time": max(0, 1 - (travel_time_minutes / 60)),
        
        # 1.0 if slot available, 0.0 if not
        "availability": 1.0 if slot_available(provider, intent.time) else 0.0,
        
        # Normalize 0–5 stars to 0–1, weight recent reviews more
        "rating": (provider.rating / 5.0) * recency_weight(provider.reviews_last_30_days),
        
        # 1.0 if service in specialization list, 0.5 if category match, 0.0 otherwise
        "specialization": specialization_score(provider.category, intent.service_type),
        
        "on_time_score": provider.on_time_score,
        
        # Inverted: high cancellation = low score
        "cancellation_risk": 1.0 - provider.cancellation_rate,
        
        # 1.0 if price ≤ budget, scales down for budget_sensitivity=high
        "price_fit": price_fit_score(provider.base_rate, intent.budget_sensitivity),
        
        # Normalize remaining capacity
        "capacity": min(1.0, provider.capacity_remaining / provider.capacity_per_day),
    }

    return sum(scores[k] * weights[k] for k in weights)
```

---

## 8. Stress-Test Scenario Handling

| Scenario | Agent Response | Trace Evidence |
|----------|---------------|----------------|
| No provider in area | AGT-07 expands radius → waitlist option | `fallback_reason: "no_providers_in_5km"` |
| Provider cancels post-confirm | AGT-06 → AGT-02 re-runs → new booking | `dispute_type: "provider_cancellation"` |
| Misspelled Roman Urdu | AGT-01 confidence < 0.75 → clarify | `clarifying_question: "..."` |
| Two users same slot | AGT-04 detects lock conflict → alternate slot | `conflict_detected: true` |
| Price dispute | AGT-06 compares quote vs charged → decision | `dispute_type: "price_disagreement"` |
| Maps API failure | AGT-07 falls back to alias table | `degraded_mode: true, fallback: "alias_table"` |

---

## 9. Trace Log Structure (for Demo & Judges)

```
Fixify Agent Trace — Booking BKG-20260514-001
================================================

[08:31:21] AGT-01 IntentAgent STARTED
  → Input: "AC bilkul kaam nahi kar raha, kal subah G-13 mein technician chahiye"
  → Language: Roman Urdu (0.94 confidence)
  → service_type: AC Repair, severity: high
  → location: G-13, time: tomorrow 08:00-12:00
  → budget_sensitivity: high
  → confidence_score: 0.91 ✓
[08:31:22] AGT-01 IntentAgent ARTIFACT PRODUCED (intent_plan.json)

[08:31:22] AGT-02 MatchingAgent STARTED (parallel with AGT-03)
  → Geocoded G-13: lat 33.6844, lng 73.0479
  → 12 providers found in category 'AC Repair'
  → 4 available tomorrow morning
  → Ranked: Ali AC Services (0.87), Raja Cooling (0.71), CoolFix (0.63)
  → Reasoning: Ali ranks #1 despite not being closest — higher on_time_score
    (0.91 vs 0.72) and AC specialization review sentiment
[08:31:24] AGT-02 MatchingAgent ARTIFACT PRODUCED (matching_plan.json)

[08:31:22] AGT-03 PricingAgent STARTED (parallel)
  → base_rate: 1500, distance: +200, urgency: +300, budget_discount: -200
  → total_quote: 1800 PKR
  → Budget-sensitive alternative: Basic inspection only, 900 PKR
[08:31:23] AGT-03 PricingAgent ARTIFACT PRODUCED (pricing_plan.json)

[08:31:31] User confirmed booking: Ali AC Services, 10:00 AM

[08:31:31] AGT-04 BookingAgent STARTED
  → Slot lock acquired for PRV-0042, 2026-05-15 10:00
  → No conflict detected
  → Booking record written: BKG-20260514-001
  → Confirmation dispatched (mock WhatsApp)
[08:31:32] AGT-04 BookingAgent ARTIFACT PRODUCED (booking_confirmation.json)

[08:31:32] AGT-05 FollowUpAgent STARTED (async)
  → Reminder scheduled: 2026-05-15 09:00
  → En-route simulation: T+5min
  → Feedback request: T+service_done
[08:31:32] AGT-05 FollowUpAgent RUNNING IN BACKGROUND

Total pipeline time: 11 seconds (incl. user confirmation wait)
Agent-only processing time: ~4.2 seconds
```
