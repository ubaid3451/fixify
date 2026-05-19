"""
AGT-03: Pricing Agent
Computes dynamic price quote with full breakdown.
Formula from /docs/03_agentic_workflow_specification.md §3.
"""
import time, json
from datetime import datetime

def run(provider: dict, intent: dict) -> dict:
    start = time.time()
    base_rate = provider.get("base_rate_pkr", 1000)
    distance_km = provider.get("distance_km", 2.0)
    urgency = intent.get("urgency_level", "medium")
    budget_sensitivity = intent.get("budget_sensitivity", "medium")

    # Distance surcharge: 50 PKR per km over 2km
    distance_surcharge = max(0, int((distance_km - 2.0) * 50))

    # Urgency adjustment
    urgency_map = {"low": 0, "medium": 100, "high": 300, "emergency": 600}
    urgency_adjustment = urgency_map.get(urgency, 100)

    # Loyalty / budget discount
    loyalty_discount = -200 if budget_sensitivity == "high" else 0

    # Demand multiplier (simplified)
    demand_multiplier = 1.1 if urgency == "high" else 1.0

    total = int((base_rate + distance_surcharge + urgency_adjustment + loyalty_discount) * demand_multiplier)
    total = max(total, int(base_rate * 0.7))  # Floor at 70% of base

    # Budget-sensitive alternative (basic inspection)
    alternative = None
    if budget_sensitivity == "high":
        alt_price = int(base_rate * 0.6)
        alternative = {
            "label": "Basic Inspection Only",
            "quote_pkr": alt_price,
            "description": "Diagnosis + minor adjustment only. Full repair billed separately."
        }

    output = {
        "quote_pkr": total,
        "quote_breakdown": {
            "base_rate": base_rate,
            "distance": distance_surcharge,
            "urgency": urgency_adjustment,
            "discount": loyalty_discount,
        },
        "budget_alternative": alternative,
    }

    return {
        "artifact_id": f"AGT-03-{datetime.utcnow().strftime('%Y%m%d-%H%M%S')}",
        "agent": "PricingAgent",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "model": "formula",
        "output": output,
        "confidence_score": 0.95,
        "reasoning": f"Base {base_rate} PKR + distance surcharge {distance_surcharge} + urgency {urgency_adjustment} + discount {loyalty_discount} = {total} PKR.",
        "duration_ms": int((time.time() - start) * 1000),
    }
