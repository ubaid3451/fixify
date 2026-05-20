"""
POST /dispute — Submit and resolve a service dispute.
Uses AGT-06 DisputeAgent decision tree.
"""
import sys, os, uuid
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "khidmatai-agents"))

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from datetime import datetime
from db.database import get_db
from db.models import Dispute

router = APIRouter()


class DisputeRequest(BaseModel):
    booking_id: str
    dispute_type: str  # no_show | quality | price_disagreement | cancellation
    details: str = ""


@router.post("/dispute")
def submit_dispute(body: DisputeRequest, db: Session = Depends(get_db)):
    try:
        from agents.dispute_agent import run as dispute_run
        artifact = dispute_run(body.booking_id, body.dispute_type, body.details)
        output = artifact["output"]
        
        # Save dispute agent trace log to /traces/
        traces_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "khidmatai-agents", "traces"))
        os.makedirs(traces_dir, exist_ok=True)
        with open(os.path.join(traces_dir, f"{output['dispute_id']}.json"), "w", encoding="utf-8") as f:
            import json
            json.dump(artifact, f, indent=2, ensure_ascii=False)
    except Exception as e:
        # Fallback without agent
        dispute_id = f"DSP-{str(uuid.uuid4())[:8].upper()}"
        output = {
            "dispute_id": dispute_id,
            "booking_id": body.booking_id,
            "dispute_type": body.dispute_type,
            "status": "under_review",
            "resolution": "Our AI agent is reviewing the case. Expected resolution in 15 minutes.",
            "refund_pkr": 0,
            "action_taken": "review",
        }

    # Apply database changes based on dispute type
    booking = db.query(Booking).filter(Booking.booking_id == body.booking_id).first()
    if booking:
        provider = db.query(Provider).filter(Provider.provider_id == booking.provider_id).first()
        if provider:
            if body.dispute_type in ("no_show", "cancellation"):
                booking.status = "cancelled"
                delta = 0.10 if body.dispute_type == "no_show" else 0.15
                provider.cancellation_rate = round(provider.cancellation_rate + delta, 2)
                # Blacklist threshold: cancellation_rate > 0.3 -> suspend provider
                if provider.cancellation_rate > 0.3:
                    provider.is_suspended = True
            elif body.dispute_type == "quality":
                booking.status = "disputed"
                provider.rating = max(1.0, round(provider.rating - 0.2, 2))
            elif body.dispute_type == "price_disagreement":
                booking.status = "disputed"

    dispute = Dispute(
        dispute_id=output["dispute_id"],
        booking_id=body.booking_id,
        dispute_type=body.dispute_type,
        details=body.details,
        status=output.get("status", "under_review"),
        resolution=output.get("resolution", ""),
    )
    db.add(dispute)
    db.commit()

    return {
        "dispute_id": output["dispute_id"],
        "status": output.get("status", "under_review"),
        "resolution": output.get("resolution", ""),
    }
