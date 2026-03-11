from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.database import Base


class HealthAssessment(Base):
    __tablename__ = "health_assessments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    bmi = Column(Float)
    bmi_category = Column(String(50))
    resting_heart_rate = Column(Integer)
    blood_pressure_systolic = Column(Integer)
    blood_pressure_diastolic = Column(Integer)
    stress_level = Column(Integer)  # 1-10
    sleep_hours = Column(Float)
    water_intake_liters = Column(Float)
    medical_conditions = Column(Text)
    current_medications = Column(Text)
    injury_notes = Column(Text)
    ai_recommendations = Column(Text)  # AI generated health insights
    assessed_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="health_assessments")
