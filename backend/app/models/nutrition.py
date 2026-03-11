from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db.database import Base


class NutritionPlan(Base):
    __tablename__ = "nutrition_plans"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(200), nullable=False)
    calorie_target = Column(Integer)
    cuisine_preference = Column(String(100), default="Indian")
    diet_type = Column(String(100))  # vegetarian, vegan, non-veg
    allergies = Column(Text)  # JSON list
    days_plan = Column(Text)  # JSON: 7-day meal plan with macros
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="nutrition_plans")
    meal_logs = relationship("MealLog", back_populates="plan", cascade="all, delete-orphan")


class MealLog(Base):
    __tablename__ = "meal_logs"

    id = Column(Integer, primary_key=True, index=True)
    plan_id = Column(Integer, ForeignKey("nutrition_plans.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    meal_name = Column(String(200))
    calories = Column(Float)
    protein_g = Column(Float)
    carbs_g = Column(Float)
    fat_g = Column(Float)
    logged_at = Column(DateTime, default=datetime.utcnow)

    plan = relationship("NutritionPlan", back_populates="meal_logs")
