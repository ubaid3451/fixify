"""
AGT-02: Matching Agent
Scores providers using 8-factor weighted algorithm.
Uses Gemini to generate plain-English reasoning per provider.
"""
import os, json, time, math
from datetime import datetime
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

WEIGHTS = {
    "travel_time": 0.20,
    "availability": 0.20,
    "rating": 0.18,
    "specialization": 0.15,
    "on_time_score": 0.12,
    "cancellation_risk": 0.08,
    "price_fit": 0.05,
    "capacity": 0.02,
}

AREA_COORDS = {
    "G-13": (33.6844, 73.0479), "G-11": (33.6920, 73.0610),
    "G-10": (33.7000, 73.0550), "G-9": (33.6950, 73.0720),
    "G-14": (33.6780, 73.0420), "F-10": (33.7050, 73.0340),
    "F-8": (33.7080, 73.0370), "F-7": (33.7150, 73.0250),
    "F-6": (33.7200, 73.0200), "I-8": (33.6700, 73.0580),
    "I-9": (33.6600, 73.0750), "I-10": (33.6800, 73.0650),
    "E-11": (33.6600, 73.0900), "DHA": (33.5650, 73.1100),
    "Bahria Town": (33.5400, 73.2000), "Rawalpindi": (33.6500, 73.0800),
}

def haversine_km(lat1, lng1, lat2, lng2):
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng/2)**2
    return R * 2 * math.asin(math.sqrt(a))

def geocode_area(location_text: str):
    for key, coords in AREA_COORDS.items():
        if key.lower() in location_text.lower():
            return coords
    return (33.6844, 73.0479)  # Default: G-13

def specialization_score(categories: list, service_type: str) -> float:
    service_lower = service_type.lower()
    for cat in categories:
        if service_lower in cat.lower() or cat.lower() in service_lower:
            return 1.0
    for cat in categories:
        words = service_lower.split()
        if any(w in cat.lower() for w in words):
            return 0.5
    return 0.0

def price_fit_score(base_rate: int, budget_sensitivity: str) -> float:
    if budget_sensitivity == "high":
        if base_rate <= 1000: return 1.0
        if base_rate <= 1500: return 0.7
        if base_rate <= 2000: return 0.4
        return 0.1
    elif budget_sensitivity == "medium":
        if base_rate <= 2000: return 1.0
        if base_rate <= 3000: return 0.7
        return 0.4
    return 1.0  # low budget sensitivity → price doesn't matter

def recency_weight(reviews_30_days: int) -> float:
    return min(1.2, 1.0 + (reviews_30_days / 100))

def score_provider(provider: dict, intent: dict, user_lat: float, user_lng: float) -> tuple:
    dist_km = haversine_km(user_lat, user_lng, provider["lat"], provider["lng"])
    travel_min = dist_km * 3.5  # ~3.5 min/km in Islamabad traffic

    categories = json.loads(provider["category"]) if isinstance(provider["category"], str) else provider["category"]

    scores = {
        "travel_time": max(0.0, 1.0 - (travel_min / 60)),
        "availability": 1.0,  # Simplified: assume available (full impl checks slot)
        "rating": min(1.0, (provider["rating"] / 5.0) * recency_weight(provider.get("reviews_last_30_days", 5))),
        "specialization": specialization_score(categories, intent.get("service_type", "")),
        "on_time_score": provider.get("on_time_score", 0.8),
        "cancellation_risk": 1.0 - provider.get("cancellation_rate", 0.1),
        "price_fit": price_fit_score(provider["base_rate_pkr"], intent.get("budget_sensitivity", "medium")),
        "capacity": min(1.0, provider.get("capacity_remaining", 1) / max(1, provider.get("capacity_per_day", 3))),
    }
    final_score = sum(scores[k] * WEIGHTS[k] for k in WEIGHTS)
    return final_score, dist_km, travel_min

def generate_reasoning(provider: dict, score: float, dist_km: float, rank: int) -> str:
    model = genai.GenerativeModel("gemini-2.5-flash")
    prompt = f"""Generate a 1-2 sentence plain English reasoning for why "{provider['name']}" is ranked #{rank} for this service request.
Provider: rating={provider['rating']}, on_time={provider['on_time_score']}, distance={dist_km:.1f}km, match_score={score:.2f}
Keep it concise and specific. No fluff."""
    try:
        r = model.generate_content(prompt)
        return r.text.strip()
    except:
        return f"Ranked #{rank} with {score:.0%} match score — {dist_km:.1f}km away, rating {provider['rating']}/5."

def run(intent: dict, providers: list) -> dict:
    start = time.time()
    location_text = intent.get("location_text", "G-13")
    user_lat, user_lng = geocode_area(location_text)

    # Filter active, verified, not suspended
    active = [p for p in providers if p.get("verified", True) and not p.get("is_suspended", False)]

    scored = []
    for p in active:
        score, dist_km, travel_min = score_provider(p, intent, user_lat, user_lng)
        scored.append((score, dist_km, travel_min, p))

    scored.sort(key=lambda x: x[0], reverse=True)
    top3 = scored[:3]

    ranked_providers = []
    for rank, (score, dist_km, travel_min, p) in enumerate(top3, 1):
        reasoning = generate_reasoning(p, score, dist_km, rank)
        categories = json.loads(p["category"]) if isinstance(p["category"], str) else p["category"]
        ranked_providers.append({
            "provider_id": p["provider_id"],
            "name": p["name"],
            "distance_km": round(dist_km, 1),
            "travel_time_min": int(travel_min),
            "rating": p["rating"],
            "reviews_count": p.get("review_count", 0),
            "available_slot": "10:00 AM",
            "match_score": round(score, 2),
            "reasoning": reasoning,
            "base_rate_pkr": p["base_rate_pkr"],
            "area": p.get("area", ""),
        })

    artifact = {
        "artifact_id": f"AGT-02-{datetime.utcnow().strftime('%Y%m%d-%H%M%S')}",
        "agent": "MatchingAgent",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "model": "gemini-1.5-flash",
        "input_intent": intent,
        "geocoded": {"lat": user_lat, "lng": user_lng, "area": location_text},
        "providers_evaluated": len(active),
        "output": ranked_providers,
        "confidence_score": round(top3[0][0], 2) if top3 else 0.0,
        "reasoning": f"Evaluated {len(active)} providers. Top match: {top3[0][3]['name']} with score {top3[0][0]:.2f}." if top3 else "No providers found.",
        "duration_ms": int((time.time() - start) * 1000),
    }
    return artifact
