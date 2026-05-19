# Fixify — Agent Trace & Control Plane Guide
### Structured JSON Logs · Reasoning Logs · Verification Scenarios

This guide explains how **Fixify's Multi-Agent Control Plane** operates, the schema of the trace logs generated on every pipeline run, and how judges or developers can locate and verify each agent's autonomous choices.

---

## 1. Trace Generation Architecture

Fixify does not run isolated LLM prompts. It coordinates a **serial and parallel agent pipeline** that writes execution tracing files directly to the shared control plane directory:
```
/Fixify-agents/traces/TRACE-YYYYMMDD-HHMMSS-XXXXXX.json
```

Each trace records:
1. **Global Pipeline Metadata**: Global unique transaction IDs, timing profile, and the user's raw mixed-language query.
2. **Discrete Agent Artifacts**: Independent logs for each participating agent (`AGT-01` through `AGT-07`) showing their model, input arguments, confidence metrics, reasoning steps, tool usage, and structural outputs.
3. **Control Plane Resolution**: The unified response sent back to the API layer, allowing total client-side synchronization and trust-building banners.

```
                  USER INPUT (multilingual text)
                              │
                              ▼
                   ┌──────────────────────┐
                   │ AGT-01: Intent Agent │
                   └──────────┬───────────┘
                              │
                    Confidence Check (0.75)
                    /                   \
            [ < 0.75 ]                 [ ≥ 0.75 ]
              /                             \
┌────────────────────────┐      ┌─────────────────────────┐
│ AGT-07: Fallback Agent │      │ AGT-02: Matching Agent  │
└────────────────────────┘      └───────────┬─────────────┘
                                            │
                                ┌───────────┴─────────────┐
                                │  AGT-03: Pricing Agent  │
                                └─────────────────────────┘
```

---

## 2. Trace Schema & Key Fields

Every trace is a standard, fully parsed JSON object conforming to the following structure:

```json
{
  "trace_id": "TRACE-20260516-222109-0B917B",
  "user_input": "AC bilkul kaam nahi kar raha, kal subah G-13 mein technician chahiye, budget zyada nahi hai",
  "user_id": "USR-001",
  "started_at": "2026-05-16T22:21:09.125Z",
  "duration_ms": 1238,
  "status": "success",
  "artifacts": [
    {
      "artifact_id": "AGT-01-20260516-222110",
      "agent": "IntentAgent",
      "timestamp": "2026-05-16T22:21:10.726Z",
      "model": "gemini-1.5-flash",
      "input": "AC bilkul kaam nahi kar raha...",
      "output": {
        "service_type": "AC Repair",
        "location_text": "G-13, Islamabad",
        "time_expression": "tomorrow morning",
        "urgency_level": "high",
        "budget_sensitivity": "high",
        "issue_severity": "severe",
        "confidence_score": 0.95,
        "detected_language": "roman_urdu",
        "clarifying_question": null
      },
      "confidence_score": 0.95,
      "reasoning": "Detected language: Roman Urdu. Severity matches 'severe'. Budget indicator matches 'high budget sensitivity'.",
      "duration_ms": 520
    }
  ],
  "response": {
    "intent": { "service_type": "AC Repair", "location": "G-13, Islamabad", ... },
    "providers": [ ... ],
    "agent_trace_id": "TRACE-20260516-222109-0B917B",
    "confidence_score": 0.95
  }
}
```

### Critical Trace Metadata Fields:
*   `trace_id`: Global execution ID generated at runtime (`TRACE-{DATETIME}-{RAND_HEX}`). Used by the mobile app to display logs in the **Agent Updates Log** panel.
*   `artifacts`: Array containing sequential agent executions. Each element is a standalone plan representing the **observe ➔ reason ➔ decide** phase.
*   `confidence_score`: The global metric of how reliable the system's analysis is for this particular match sequence.

---

## 3. How to Validate Scenarios (For Judges)

We have pre-seeded trace logs for three key stress scenarios in the `/Fixify-agents/traces/` directory.

### Scenario 1: Happy Path (Roman Urdu Query Processing)
*   **Trace Filename**: Locate a trace showing `status: "success"`.
*   **How to Verify**:
    1. Check `user_input` for conversational Roman Urdu (e.g., *"ac theek karna hai"*).
    2. Open the `IntentAgent` artifact and confirm `detected_language: "roman_urdu"` and `confidence_score >= 0.75`.
    3. Verify `MatchingAgent` ranked list contains Ali AC Services as top match based on the 8-factor formula, returning an explicit `reasoning` string explaining why they beat out other local providers.
    4. Confirm `PricingAgent` output contains the detailed price breakdown (`base_rate`, `distance_surcharge`, `urgency_adjustment`, `discount`) yielding the final PKR quote.

### Scenario 2: Fallback Path (Low Confidence / Clarification)
*   **Trace Filename**: Open `TRACE-20260516-222109-0B917B.json`.
*   **How to Verify**:
    1. Notice `confidence_score` in the `IntentAgent` is `0.6` (under the strict `0.75` threshold).
    2. Confirm `clarifying_question` contains a natural question for the user (e.g., *"Could you please clarify the service you need?"*).
    3. Confirm a second artifact is appended for `FallbackAgent` representing `scenario: "low_confidence_language"`, returning `action: "ask_clarification"` to the client.

### Scenario 3: Dispute Resolving (No-Show Penalty & Rebooking)
*   **Verification**:
    1. Triggered when the user presses **Report No-Show** or files a post-service dispute in the mobile interface.
    2. Confirm SQLite transitions the provider's cancellation rate (`cancellation_rate += 0.1`).
    3. Confirm the Dispute Agent artifact resolves the conflict by flagging the provider, scheduling an alternate booking, and issuing a mock refund log inside SQLite.

---

## 4. Local Execution & Triggering Traces

To generate a fresh trace file via CLI:

```powershell
# Run the pipeline with any service text
python orchestrator.py "electrician chahiye kal subah f-10 main"
```

The system will instantly output the ranked list and generate a new `.json` trace file in `Fixify-agents/traces/`.
