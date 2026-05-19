"""
AGT-05: Follow-Up Agent (Async simulation)
Simulates en-route updates and reminder scheduling.
"""
import time, json
from datetime import datetime, timedelta

def run(booking: dict) -> dict:
    start = time.time()
    booking_id = booking.get("booking_id", "BKG-DEMO")
    provider_name = booking.get("receipt", {}).get("provider_name", "Provider")

    now = datetime.utcnow()
    updates = [
        f"{(now - timedelta(minutes=60)).strftime('%H:%M')} Reminder sent to user ✓",
        f"{(now - timedelta(minutes=2)).strftime('%H:%M')} {provider_name} confirmed — en route ✓",
        f"{now.strftime('%H:%M')} Estimated arrival: 8 minutes",
    ]

    followup_log = {
        "booking_id": booking_id,
        "reminder_sent": True,
        "reminder_time": (now - timedelta(hours=1)).isoformat() + "Z",
        "en_route_update_sent": True,
        "provider_eta_min": 8,
        "status": "en_route",
        "updates": updates,
        "feedback_request_scheduled": (now + timedelta(hours=2)).isoformat() + "Z",
    }

    return {
        "artifact_id": f"AGT-05-{datetime.utcnow().strftime('%Y%m%d-%H%M%S')}",
        "agent": "FollowUpAgent",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "model": "scheduler",
        "output": followup_log,
        "confidence_score": 1.0,
        "reasoning": f"Reminder dispatched. {provider_name} is en route. Feedback request scheduled post-completion.",
        "duration_ms": int((time.time() - start) * 1000),
    }
