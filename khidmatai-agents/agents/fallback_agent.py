"""
AGT-07: Fallback Agent
Handles edge cases: no providers, Maps API failure, low confidence language.
"""
import time
from datetime import datetime

def run(scenario: str, context: dict = None) -> dict:
    start = time.time()
    context = context or {}

    scenarios = {
        "no_providers": {
            "message": "Koi provider nahi mila aapke area mein. Hum search area barha rahe hain (10km).",
            "action": "expand_radius",
            "suggestion": "Try expanding to nearby areas or selecting a different time slot.",
            "degraded_mode": False,
        },
        "maps_api_failure": {
            "message": "Location service temporarily unavailable. Using area-based matching.",
            "action": "use_alias_table",
            "suggestion": "Results based on area name matching — accuracy slightly reduced.",
            "degraded_mode": True,
        },
        "low_confidence_language": {
            "message": context.get("clarifying_question", "Kya aap service aur location confirm kar sakte hain?"),
            "action": "ask_clarification",
            "suggestion": "Please confirm the service type and your area.",
            "degraded_mode": False,
        },
        "double_booking": {
            "message": "Yeh slot already book ho gaya. Agle available slots yeh hain.",
            "action": "offer_alternate_slots",
            "suggestion": "Next available: 11:00 AM, 2:00 PM, tomorrow 10:00 AM",
            "degraded_mode": False,
        },
    }

    result = scenarios.get(scenario, {
        "message": "An unexpected error occurred. Please try again.",
        "action": "retry",
        "suggestion": "Please rephrase your request.",
        "degraded_mode": False,
    })

    return {
        "artifact_id": f"AGT-07-{datetime.utcnow().strftime('%Y%m%d-%H%M%S')}",
        "agent": "FallbackAgent",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "model": "rule_based",
        "scenario": scenario,
        "output": result,
        "confidence_score": 0.85,
        "reasoning": f"Fallback triggered for scenario: {scenario}. Action: {result['action']}.",
        "duration_ms": int((time.time() - start) * 1000),
    }
