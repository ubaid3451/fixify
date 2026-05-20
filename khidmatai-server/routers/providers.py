"""
GET /providers, GET /providers/nearby — Provider listing endpoints.
"""
import json, math
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from typing import List
from sqlalchemy.orm import Session
from db.database import get_db
from db.models import Provider

router = APIRouter()


def haversine_km(lat1, lng1, lat2, lng2):
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng/2)**2
    return R * 2 * math.asin(math.sqrt(a))


def provider_to_dict(p: Provider) -> dict:
    return {
        "provider_id": p.provider_id,
        "name": p.name,
        "category": json.loads(p.category),
        "area": p.area,
        "rating": p.rating,
        "review_count": p.review_count,
        "on_time_score": p.on_time_score,
        "base_rate_pkr": p.base_rate_pkr,
        "verified": p.verified,
        "specialization_level": p.specialization_level,
    }


@router.get("/providers")
def list_providers(
    category: str = Query(None, description="Filter by service category"),
    area: str = Query(None, description="Filter by area"),
    db: Session = Depends(get_db)
):
    q = db.query(Provider).filter(Provider.is_suspended == False, Provider.verified == True)
    if area:
        q = q.filter(Provider.area.ilike(f"%{area}%"))
    providers = q.all()
    if category:
        cat_lower = category.lower()
        providers = [p for p in providers if any(cat_lower in c.lower() for c in json.loads(p.category))]
    return [provider_to_dict(p) for p in providers]


@router.get("/providers/nearby")
def nearby_providers(
    lat: float = Query(...),
    lng: float = Query(...),
    radius_km: float = Query(10.0),
    category: str = Query(None),
    db: Session = Depends(get_db)
):
    providers = db.query(Provider).filter(Provider.is_suspended == False, Provider.verified == True).all()
    results = []
    for p in providers:
        dist = haversine_km(lat, lng, p.lat, p.lng)
        if dist <= radius_km:
            d = provider_to_dict(p)
            d["distance_km"] = round(dist, 1)
            results.append(d)
    if category:
        cat_lower = category.lower()
        results = [r for r in results if any(cat_lower in c.lower() for c in r["category"])]
    results.sort(key=lambda x: x["distance_km"])
    return results


@router.get("/providers/{provider_id}")
def get_provider(provider_id: str, db: Session = Depends(get_db)):
    p = db.query(Provider).filter(Provider.provider_id == provider_id).first()
    if not p:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Provider not found")
    d = provider_to_dict(p)
    d["cancellation_rate"] = p.cancellation_rate
    d["is_suspended"] = p.is_suspended
    d["capacity_remaining"] = p.capacity_remaining
    d["capacity_per_day"] = p.capacity_per_day
    d["risk_score"] = p.risk_score
    return d


class ProviderCreate(BaseModel):
    provider_id: str
    name: str
    category: List[str]
    area: str
    base_rate_pkr: int = 1000


@router.post("/providers")
def create_provider(body: ProviderCreate, db: Session = Depends(get_db)):
    existing = db.query(Provider).filter(Provider.provider_id == body.provider_id).first()
    if existing:
        existing.name = body.name
        existing.category = json.dumps(body.category)
        existing.area = body.area
        existing.base_rate_pkr = body.base_rate_pkr
        db.commit()
        return {"success": True, "provider_id": body.provider_id, "message": "Updated existing provider"}
        
    import random
    new_provider = Provider(
        provider_id=body.provider_id,
        name=body.name,
        category=json.dumps(body.category),
        specialization_level="intermediate",
        lat=33.68 + random.uniform(-0.02, 0.02),
        lng=73.05 + random.uniform(-0.02, 0.02),
        area=body.area,
        rating=5.0,
        review_count=0,
        reviews_last_30_days=0,
        on_time_score=1.0,
        cancellation_rate=0.0,
        base_rate_pkr=body.base_rate_pkr,
        availability=json.dumps({
            "monday": ["08:00-18:00"],
            "tuesday": ["08:00-18:00"],
            "wednesday": ["08:00-18:00"],
            "thursday": ["08:00-18:00"],
            "friday": ["08:00-18:00"],
            "saturday": ["08:00-18:00"]
        }),
        capacity_per_day=3,
        capacity_remaining=3,
        languages=json.dumps(["Urdu", "English"]),
        risk_score=0.0,
        verified=True,
        is_suspended=False
    )
    db.add(new_provider)
    db.commit()
    return {"success": True, "provider_id": body.provider_id}

