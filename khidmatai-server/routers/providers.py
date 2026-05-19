"""
GET /providers, GET /providers/nearby — Provider listing endpoints.
"""
import json, math
from fastapi import APIRouter, Depends, Query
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
