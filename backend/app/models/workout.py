from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.database import Base


class WorkoutPlan(Base):
    __tablename__ = "workout_plans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(200), nullable=False)
    goal = Column(String(100))
    fitness_level = Column(String(50))
    workout_type = Column(String(100))  # home, gym, travel
    duration_minutes = Column(Integer)
    days_plan = Column(Text)  # JSON: list of 7 days with exercises
    is_active = Column(Boolean, default=True)
    context_override = Column(String(200))  # travel, injury, mood
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="workouts")
    sessions = relationship("WorkoutSession", back_populates="plan", cascade="all, delete-orphan")


class WorkoutSession(Base):
    __tablename__ = "workout_sessions"

    id = Column(Integer, primary_key=True, index=True)
    plan_id = Column(Integer, ForeignKey("workout_plans.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    day_number = Column(Integer)
    completed = Column(Boolean, default=False)
    exercises_done = Column(Text)  # JSON list
    duration_actual = Column(Integer)
    calories_burned = Column(Float)
    notes = Column(Text)
    completed_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)

    plan = relationship("WorkoutPlan", back_populates="sessions")
