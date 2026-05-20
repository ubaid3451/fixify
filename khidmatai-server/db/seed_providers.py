"""Seed 50+ mock providers across Islamabad into SQLite."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from db.database import engine, SessionLocal, create_tables
from db.models import Provider

PROVIDERS = []

def seed():
    create_tables()
    db = SessionLocal()
    try:
        existing = db.query(Provider).count()
        if existing > 0:
            print(f"DB already has {existing} providers. Skipping seed.")
            return
        for p in PROVIDERS:
            provider = Provider(
                provider_id=p["provider_id"],
                name=p["name"],
                category=json.dumps(p["category"]),
                specialization_level=p["specialization_level"],
                lat=p["lat"],
                lng=p["lng"],
                area=p["area"],
                rating=p["rating"],
                review_count=p["review_count"],
                reviews_last_30_days=p["reviews_last_30_days"],
                on_time_score=p["on_time_score"],
                cancellation_rate=p["cancellation_rate"],
                base_rate_pkr=p["base_rate_pkr"],
                availability=json.dumps(p["availability"]),
                capacity_per_day=p["capacity_per_day"],
                capacity_remaining=p["capacity_per_day"],
                languages=json.dumps(p["languages"]),
                risk_score=p["risk_score"],
                verified=p["verified"],
                is_suspended=False,
            )
            db.add(provider)
        db.commit()
        print(f"Seeded {len(PROVIDERS)} providers successfully.")
    except Exception as e:
        db.rollback()
        print(f"Seed failed: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed()
