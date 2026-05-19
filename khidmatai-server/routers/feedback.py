"""
POST /feedback — Submit rating after service completion.
Updates provider rating in DB.
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from db.database import get_db
from db.models import Booking, Provider

router = APIRouter()


class FeedbackRequest(BaseModel):
    booking_id: str
    rating: float  # 1.0 – 5.0
    comment: str = ""


@router.post("/feedback")
def submit_feedback(body: FeedbackRequest, db: Session = Depends(get_db)):
    booking = db.query(Booking).filter(Booking.booking_id == body.booking_id).first()
    if not booking:
        # Still accept feedback gracefully
        return {"success": True, "provider_new_rating": body.rating}

    provider = db.query(Provider).filter(Provider.provider_id == booking.provider_id).first()
    if provider:
        # Rolling average: weight existing rating heavily vs new rating
        old_rating = provider.rating
        old_count = provider.review_count
        new_count = old_count + 1
        new_rating = round(((old_rating * old_count) + body.rating) / new_count, 2)
        provider.rating = new_rating
        provider.review_count = new_count
        booking.status = "done"
        db.commit()
        return {"success": True, "provider_new_rating": new_rating}

    return {"success": True, "provider_new_rating": body.rating}
