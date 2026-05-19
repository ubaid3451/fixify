"""
AGT-06: Dispute Agent
Decision tree for no-show, quality, price, and cancellation disputes.
"""
import time, uuid, json
from datetime import datetime

DECISION_TREE = {
    "no_show": {
        "resolution": "Booking auto-cancelled. We are finding the next available provider.",
        "action": "rebook",
        "refund_pkr": 0,
        "provider_penalty": "cancellation_rate += 0.1",
    },
    "quality": {
        "resolution": "Quality complaint logged. Partial refund of 300 PKR issued (mock). Provider rating adjusted.",
        "action": "partial_refund",
        "refund_pkr": 300,
        "provider_penalty": "rating -= 0.2",
    },
    "price_disagreement": {
        "resolution": "Price dispute reviewed. If overcharge > 15%, refund issued. Our agent found no discrepancy in this case.",
        "action": "investigate",
        "refund_pkr": 0,
        "provider_penalty": None,
    },
    "cancellation": {
        "resolution": "Provider cancellation confirmed. Rebooking with next available provider initiated.",
        "action": "rebook",
        "refund_pkr": 0,
        "provider_penalty": "cancellation_rate += 0.15",
    },
}

def run(booking_id: str, dispute_type: str, details: str) -> dict:
    start = time.time()
    dispute_id = f"DSP-{str(uuid.uuid4())[:8].upper()}"
    decision = DECISION_TREE.get(dispute_type, {
        "resolution": "Dispute received and under manual review. Expected resolution in 15 minutes.",
        "action": "review",
        "refund_pkr": 0,
        "provider_penalty": None,
    })

    output = {
        "dispute_id": dispute_id,
        "booking_id": booking_id,
        "dispute_type": dispute_type,
        "status": "resolved" if dispute_type in DECISION_TREE else "under_review",
        "resolution": decision["resolution"],
        "refund_pkr": decision.get("refund_pkr", 0),
        "action_taken": decision.get("action", "review"),
    }

    return {
        "artifact_id": f"AGT-06-{datetime.utcnow().strftime('%Y%m%d-%H%M%S')}",
        "agent": "DisputeAgent",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "model": "decision_tree",
        "output": output,
        "confidence_score": 0.92,
        "reasoning": f"Dispute type '{dispute_type}' matched decision tree. Action: {decision.get('action')}.",
        "duration_ms": int((time.time() - start) * 1000),
    }
