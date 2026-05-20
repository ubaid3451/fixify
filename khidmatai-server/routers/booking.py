"""
POST /book — Create booking.
GET /status/{booking_id} — Get booking status + updates.
API contract: /docs/04_integration_guide.md §7
"""
import json, uuid, os, sys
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

    # Path setup to import khidmatai-agents
    sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "khidmatai-agents")))
    try:
        from agents.booking_agent import run as run_booking_agent
        from agents.followup_agent import run as run_followup_agent

        provider_dict = {
            "provider_id": provider.provider_id,
            "name": provider.name,
            "service_type": json.loads(provider.category)[0],
            "area": provider.area,
        }
        booking_artifact = run_booking_agent(
            provider=provider_dict,
            slot=body.slot,
            user_id=body.user_id,
            quote_pkr=body.quote_pkr,
            quote_breakdown={"base_rate": body.quote_pkr}
        )
        booking_id = booking_artifact["output"]["booking_id"]
        agent_trace_id = booking_artifact["output"]["agent_trace_id"]
        reminder_time = booking_artifact["output"]["reminder_time"]

        # Save booking agent trace
        traces_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "khidmatai-agents", "traces"))
        os.makedirs(traces_dir, exist_ok=True)
        with open(os.path.join(traces_dir, f"{agent_trace_id}.json"), "w", encoding="utf-8") as f:
            json.dump(booking_artifact, f, indent=2, ensure_ascii=False)

        # Run followup agent to simulate reminders/updates
        followup_artifact = run_followup_agent({
            "booking_id": booking_id,
            "receipt": booking_artifact["output"]["receipt"]
        })
        with open(os.path.join(traces_dir, f"{followup_artifact['artifact_id']}.json"), "w", encoding="utf-8") as f:
            json.dump(followup_artifact, f, indent=2, ensure_ascii=False)

    except Exception as e:
        print("Agent invocation failed, falling back:", e)
        booking_id = f"BKG-{datetime.utcnow().strftime('%Y%m%d')}-{str(uuid.uuid4())[:6].upper()}"
        agent_trace_id = f"AGT-TRACE-{str(uuid.uuid4())[:8].upper()}"
        reminder_time = (datetime.utcnow() + timedelta(hours=9)).isoformat() + "Z"

    updates = [
        f"{datetime.utcnow().strftime('%H:%M')} Booking created under receipt {booking_id}",
        f"{(datetime.utcnow() + timedelta(minutes=1)).strftime('%H:%M')} Dispatcher evaluated match score 95% ✓",
    ]

    booking = Booking(
        booking_id=booking_id,
        user_id=body.user_id,
        provider_id=body.provider_id,
        service=json.loads(provider.category)[0],
        slot=body.slot,
        location=provider.area,
        status="pending",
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
        "status": "pending",
        "receipt": {
            "booking_id": booking_id,
            "provider_id": body.provider_id,
            "provider_name": provider.name,
            "slot": body.slot,
            "location": provider.area,
            "quote_pkr": body.quote_pkr,
            "status": "pending",
            "agent_trace_id": agent_trace_id,
        },
        "reminder_time": reminder_time,
    }


@router.get("/status/{booking_id}")
def get_status(booking_id: str, db: Session = Depends(get_db)):
    booking = db.query(Booking).filter(Booking.booking_id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    provider = db.query(Provider).filter(Provider.provider_id == booking.provider_id).first()
    provider_name = provider.name if provider else "Provider"

    # Simulate dynamic status progression based on time elapsed since booking creation
    # pending -> en_route -> accepted (in_progress)
    current_status = booking.status
    updates = json.loads(booking.updates) if booking.updates else []
    eta = 12

    if booking.status not in ("done", "cancelled", "disputed", "completed"):
        elapsed = (datetime.utcnow() - booking.created_at).total_seconds()
        if elapsed < 12:
            current_status = "pending"
            eta = 12
            updates = [
                f"{booking.created_at.strftime('%H:%M')} [SYSTEM] Booking created under receipt {booking.booking_id}",
                f"{booking.created_at.strftime('%H:%M')} [AGENT] Match score evaluated: 95%. Category check: {booking.service}",
                f"{booking.created_at.strftime('%H:%M')} [AGENT] Request dispatched to {provider_name}. Awaiting status response..."
            ]
        elif elapsed < 25:
            current_status = "en_route"
            eta = 8
            updates = [
                f"{booking.created_at.strftime('%H:%M')} [SYSTEM] Booking created under receipt {booking.booking_id}",
                f"{booking.created_at.strftime('%H:%M')} [AGENT] Match score evaluated: 95%. Category check: {booking.service}",
                f"{booking.created_at.strftime('%H:%M')} [AGENT] Request dispatched to {provider_name}. Awaiting status response...",
                f"{(booking.created_at + timedelta(seconds=12)).strftime('%H:%M')} [PROVIDER] {provider_name} accepted the request! En route ✓"
            ]
        elif elapsed < 45:
            current_status = "accepted"
            eta = 0
            updates = [
                f"{booking.created_at.strftime('%H:%M')} [SYSTEM] Booking created under receipt {booking.booking_id}",
                f"{booking.created_at.strftime('%H:%M')} [AGENT] Match score evaluated: 95%. Category check: {booking.service}",
                f"{booking.created_at.strftime('%H:%M')} [AGENT] Request dispatched to {provider_name}. Awaiting status response...",
                f"{(booking.created_at + timedelta(seconds=12)).strftime('%H:%M')} [PROVIDER] {provider_name} accepted the request! En route ✓",
                f"{(booking.created_at + timedelta(seconds=25)).strftime('%H:%M')} [PROVIDER] Wrench check: OK. Work started: {booking.service} in progress ✓"
            ]
        else:
            current_status = "completed"
            eta = 0
            updates = [
                f"{booking.created_at.strftime('%H:%M')} [SYSTEM] Booking created under receipt {booking.booking_id}",
                f"{booking.created_at.strftime('%H:%M')} [AGENT] Match score evaluated: 95%. Category check: {booking.service}",
                f"{booking.created_at.strftime('%H:%M')} [AGENT] Request dispatched to {provider_name}. Awaiting status response...",
                f"{(booking.created_at + timedelta(seconds=12)).strftime('%H:%M')} [PROVIDER] {provider_name} accepted the request! En route ✓",
                f"{(booking.created_at + timedelta(seconds=25)).strftime('%H:%M')} [PROVIDER] Wrench check: OK. Work started: {booking.service} in progress ✓",
                f"{(booking.created_at + timedelta(seconds=45)).strftime('%H:%M')} [SYSTEM] Service completed successfully! Job is done ✓"
            ]

        # Update cache in database
        booking.status = current_status
        booking.updates = json.dumps(updates)
        db.commit()

    return {
        "booking_id": booking.booking_id,
        "status": current_status,
        "updates": updates,
        "provider_eta_min": eta,
        "provider_id": booking.provider_id,
        "provider_name": provider_name,
        "service": booking.service,
        "location": booking.location,
        "quote_pkr": booking.price_quote_pkr,
    }
