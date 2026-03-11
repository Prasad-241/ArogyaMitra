from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.database import Base


class ProgressEntry(Base):
    __tablename__ = "progress_entries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    weight_kg = Column(Float)
    body_fat_percent = Column(Float)
    muscle_mass_kg = Column(Float)
    chest_cm = Column(Float)
    waist_cm = Column(Float)
    hips_cm = Column(Float)
    workouts_completed = Column(Integer, default=0)
    calories_burned_week = Column(Float, default=0)
    notes = Column(Text)
    recorded_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="progress_entries")


class CharityEntry(Base):
    __tablename__ = "charity_entries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    points_earned = Column(Integer)
    donation_amount = Column(Float)
    charity_name = Column(String(200))
    trigger_event = Column(String(200))  # "7-day streak", "workout completed"
    donated_at = Column(DateTime, default=datetime.utcnow)
