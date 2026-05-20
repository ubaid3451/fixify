"""
Fixify Orchestrator — Main Pipeline Runner
Runs: Intent → Matching → Pricing (parallel) → Response
Saves all artifacts to /traces/
"""
import os, sys, json, asyncio, uuid
from datetime import datetime
from pathlib import Path

sys.path.insert(0, os.path.dirname(__file__))
from agents import intent_agent, matching_agent, pricing_agent, fallback_agent

TRACES_DIR = Path(__file__).parent / "traces"
TRACES_DIR.mkdir(exist_ok=True)

# --- Mock provider data for standalone testing ---
MOCK_PROVIDERS = []


def save_trace(trace_id: str, data: dict):
    path = TRACES_DIR / f"{trace_id}.json"
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    return str(path)


def run_pipeline(user_input: str, user_id: str = "USR-001", providers: list = None) -> dict:
    trace_id = f"TRACE-{datetime.utcnow().strftime('%Y%m%d-%H%M%S')}-{str(uuid.uuid4())[:6].upper()}"
    pipeline_start = datetime.utcnow()
    all_artifacts = []

    # --- AGT-01: Intent Agent ---
    print(f"[{trace_id}] AGT-01 IntentAgent STARTED")
    intent_artifact = intent_agent.run(user_input)
    all_artifacts.append(intent_artifact)
    intent = intent_artifact["output"]
    print(f"[{trace_id}] AGT-01 IntentAgent DONE — service: {intent.get('service_type')}, confidence: {intent.get('confidence_score')}")

    # Check confidence threshold
    if intent.get("confidence_score", 1.0) < 0.75:
        fallback = fallback_agent.run("low_confidence_language", {"clarifying_question": intent.get("clarifying_question")})
        all_artifacts.append(fallback)
        trace_data = {"trace_id": trace_id, "artifacts": all_artifacts, "status": "needs_clarification"}
        save_trace(trace_id, trace_data)
        return {
            "status": "needs_clarification",
            "clarifying_question": intent.get("clarifying_question"),
            "agent_trace_id": trace_id,
            "confidence_score": intent.get("confidence_score", 0.0),
        }

    # --- AGT-02: Matching Agent ---
    provider_list = providers if providers is not None else MOCK_PROVIDERS
    print(f"[{trace_id}] AGT-02 MatchingAgent STARTED — {len(provider_list)} providers")
    matching_artifact = matching_agent.run(intent, provider_list)
    all_artifacts.append(matching_artifact)
    ranked_providers = matching_artifact["output"]
    print(f"[{trace_id}] AGT-02 MatchingAgent DONE — top: {ranked_providers[0]['name'] if ranked_providers else 'none'}")

    if not ranked_providers:
        fallback = fallback_agent.run("no_providers", {})
        all_artifacts.append(fallback)
        trace_data = {"trace_id": trace_id, "artifacts": all_artifacts, "status": "no_providers"}
        save_trace(trace_id, trace_data)
        return {"status": "no_providers", "message": fallback["output"]["message"], "agent_trace_id": trace_id}

    # --- AGT-03: Pricing Agent (uses top provider) ---
    top_provider = ranked_providers[0]
    print(f"[{trace_id}] AGT-03 PricingAgent STARTED")
    pricing_artifact = pricing_agent.run(top_provider, intent)
    all_artifacts.append(pricing_artifact)
    pricing = pricing_artifact["output"]
    print(f"[{trace_id}] AGT-03 PricingAgent DONE — quote: {pricing['quote_pkr']} PKR")

    # Enrich providers with quotes
    for p in ranked_providers:
        p_pricing = pricing_agent.run(p, intent)
        p["quote_pkr"] = p_pricing["output"]["quote_pkr"]
        p["quote_breakdown"] = p_pricing["output"]["quote_breakdown"]

    # --- Build final response ---
    response = {
        "intent": {
            "service_type": intent.get("service_type"),
            "location": intent.get("location_text"),
            "time": intent.get("time_expression"),
            "urgency_level": intent.get("urgency_level"),
            "budget_sensitivity": intent.get("budget_sensitivity"),
            "confidence_score": intent.get("confidence_score"),
        },
        "providers": ranked_providers,
        "agent_trace_id": trace_id,
        "confidence_score": round(matching_artifact.get("confidence_score", 0.0), 2),
    }

    # Save full trace
    duration_ms = int((datetime.utcnow() - pipeline_start).total_seconds() * 1000)
    trace_data = {
        "trace_id": trace_id,
        "user_input": user_input,
        "user_id": user_id,
        "started_at": pipeline_start.isoformat() + "Z",
        "duration_ms": duration_ms,
        "artifacts": all_artifacts,
        "response": response,
        "status": "success",
    }
    trace_path = save_trace(trace_id, trace_data)
    print(f"[{trace_id}] Pipeline complete in {duration_ms}ms — trace: {trace_path}")

    return response


if __name__ == "__main__":
    inp = sys.argv[1] if len(sys.argv) > 1 else "AC bilkul kaam nahi kar raha, kal subah G-13 mein technician chahiye, budget zyada nahi hai"
    result = run_pipeline(inp)
    print(json.dumps(result, indent=2, ensure_ascii=False))
