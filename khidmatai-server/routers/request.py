"""
POST /request — Main entry point.
Calls the agent orchestration pipeline and returns ranked providers.
API contract: /docs/04_integration_guide.md §7
"""
import sys, os
# Use absolute path to ensure agents are always found
BASE_DIR = "E:\\Projects\\Mobile App"
AGENT_PATH = os.path.join(BASE_DIR, "khidmatai-agents")
if AGENT_PATH not in sys.path:
    sys.path.insert(0, AGENT_PATH)

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
import json

from db.database import get_db
from db.models import Provider

router = APIRouter()


class RequestBody(BaseModel):
    user_input: str
    user_id: str = "USR-001"


def providers_to_dicts(db_providers):
    result = []
    for p in db_providers:
        result.append({
            "provider_id": p.provider_id,
            "name": p.name,
            "category": json.loads(p.category),
            "specialization_level": p.specialization_level,
            "lat": p.lat,
            "lng": p.lng,
            "area": p.area,
            "rating": p.rating,
            "review_count": p.review_count,
            "reviews_last_30_days": p.reviews_last_30_days,
            "on_time_score": p.on_time_score,
            "cancellation_rate": p.cancellation_rate,
            "base_rate_pkr": p.base_rate_pkr,
            "capacity_per_day": p.capacity_per_day,
            "capacity_remaining": p.capacity_remaining,
            "verified": p.verified,
            "is_suspended": p.is_suspended,
        })
    return result


@router.post("/request")
async def handle_request(body: RequestBody, db: Session = Depends(get_db)):
    try:
        from orchestrator import run_pipeline
        db_providers = db.query(Provider).filter(
            Provider.verified == True,
            Provider.is_suspended == False,
        ).all()
        providers = providers_to_dicts(db_providers)
        result = run_pipeline(body.user_input, body.user_id, providers)
        return result
    except ImportError:
        # Orchestrator not found — return structured mock with note
        raise HTTPException(
            status_code=503,
            detail="Agent pipeline not available. Ensure Fixify-agents is in the Python path."
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
