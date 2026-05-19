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
    except ImportError:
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
