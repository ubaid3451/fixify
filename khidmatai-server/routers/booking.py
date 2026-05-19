"""
POST /book — Create booking.
GET /status/{booking_id} — Get booking status + updates.
API contract: /docs/04_integration_guide.md §7
"""
import json, uuid
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from db.database import get_db
from db.models import Booking, Provider

router = APIRouter()


class BookRequest(BaseModel):
    provider_id: str
    slot: str
    user_id: str = "USR-001"
    quote_pkr: int


@router.post("/book")
def create_booking(body: BookRequest, db: Session = Depends(get_db)):
    provider = db.query(Provider).filter(Provider.provider_id == body.provider_id).first()
    if not provider:
        raise HTTPException(status_code=404, detail="Provider not found")
    if provider.capacity_remaining <= 0:
        raise HTTPException(status_code=409, detail="Provider has no remaining capacity for this slot")

    booking_id = f"BKG-{datetime.utcnow().strftime('%Y%m%d')}-{str(uuid.uuid4())[:6].upper()}"
    agent_trace_id = f"AGT-TRACE-{str(uuid.uuid4())[:8].upper()}"
    reminder_time = (datetime.utcnow() + timedelta(hours=9)).isoformat() + "Z"

    receipt = {
        "booking_id": booking_id,
        "provider_id": body.provider_id,
        "provider_name": provider.name,
        "slot": body.slot,
        "location": provider.area,
        "quote_pkr": body.quote_pkr,
        "status": "confirmed",
        "agent_trace_id": agent_trace_id,
    }

    updates = [
        f"{datetime.utcnow().strftime('%H:%M')} Booking confirmed ✓",
        f"{(datetime.utcnow() + timedelta(minutes=30)).strftime('%H:%M')} Reminder scheduled ✓",
    ]

    booking = Booking(
        booking_id=booking_id,
        user_id=body.user_id,
        provider_id=body.provider_id,
        service=json.loads(provider.category)[0],
        slot=body.slot,
        location=provider.area,
        status="confirmed",
        price_quote_pkr=body.quote_pkr,
        price_breakdown=json.dumps({"total": body.quote_pkr}),
        confirmation_sent=True,
        reminder_scheduled=reminder_time,
        agent_trace_id=agent_trace_id,
        updates=json.dumps(updates),
    )
    db.add(booking)

    # Decrement provider capacity
    provider.capacity_remaining = max(0, provider.capacity_remaining - 1)
    db.commit()

    return {
        "booking_id": booking_id,
        "status": "confirmed",
        "receipt": receipt,
        "reminder_time": reminder_time,
    }


@router.get("/status/{booking_id}")
def get_status(booking_id: str, db: Session = Depends(get_db)):
    booking = db.query(Booking).filter(Booking.booking_id == booking_id).first()
    if not booking:
        # Return demo status for unknown booking IDs
        return {
            "booking_id": booking_id,
            "status": "en_route",
            "updates": [
                "09:00 Reminder sent ✓",
                "09:58 Provider en route ✓",
                "10:02 Provider arrived ✓",
            ],
            "provider_eta_min": 5,
        }
    updates = json.loads(booking.updates) if booking.updates else []
    return {
        "booking_id": booking.booking_id,
        "status": booking.status,
        "updates": updates,
        "provider_eta_min": 8,
    }
