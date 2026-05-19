"""
SQLAlchemy models for Fixify.
Schema follows /docs/01_system_architecture.md §5 & §6.
"""
import json
from sqlalchemy import Column, String, Float, Integer, Boolean, Text, DateTime
from sqlalchemy.orm import DeclarativeBase
from datetime import datetime


class Base(DeclarativeBase):
    pass


class Provider(Base):
    __tablename__ = "providers"

    provider_id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    category = Column(Text, nullable=False)       # JSON list stored as string
    specialization_level = Column(String, default="intermediate")
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    area = Column(String, nullable=False)
    rating = Column(Float, default=4.0)
    review_count = Column(Integer, default=0)
    reviews_last_30_days = Column(Integer, default=0)
    on_time_score = Column(Float, default=0.85)
    cancellation_rate = Column(Float, default=0.05)
    base_rate_pkr = Column(Integer, default=1000)
    availability = Column(Text, nullable=False)  # JSON
    capacity_per_day = Column(Integer, default=3)
    capacity_remaining = Column(Integer, default=3)
    languages = Column(Text, default='["Urdu"]')   # JSON list
    risk_score = Column(Float, default=0.1)
    verified = Column(Boolean, default=True)
    is_suspended = Column(Boolean, default=False)

    def category_list(self):
        return json.loads(self.category)

    def availability_dict(self):
        return json.loads(self.availability)


class Booking(Base):
    __tablename__ = "bookings"

    booking_id = Column(String, primary_key=True, index=True)
    user_id = Column(String, nullable=False)
    provider_id = Column(String, nullable=False)
    service = Column(String, nullable=False)
    slot = Column(String, nullable=False)           # ISO datetime string
    location = Column(String, nullable=False)
    status = Column(String, default="confirmed")    # confirmed|en_route|in_progress|done|cancelled
    price_quote_pkr = Column(Integer, nullable=False)
    price_breakdown = Column(Text, nullable=False)  # JSON
    confirmation_sent = Column(Boolean, default=True)
    reminder_scheduled = Column(String, nullable=True)
    agent_trace_id = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updates = Column(Text, default="[]")            # JSON list of status update strings


class Dispute(Base):
    __tablename__ = "disputes"

    dispute_id = Column(String, primary_key=True, index=True)
    booking_id = Column(String, nullable=False)
    dispute_type = Column(String, nullable=False)   # no_show|quality|price_disagreement|cancellation
    details = Column(Text, nullable=False)
    status = Column(String, default="under_review") # under_review|resolved|escalated
    resolution = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
