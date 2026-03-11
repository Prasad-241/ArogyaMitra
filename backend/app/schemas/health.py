from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class HealthAssessmentCreate(BaseModel):
    resting_heart_rate: Optional[int] = Field(None, ge=30, le=220)
    blood_pressure_systolic: Optional[int] = Field(None, ge=70, le=250)
    blood_pressure_diastolic: Optional[int] = Field(None, ge=40, le=150)
    stress_level: Optional[int] = Field(None, ge=1, le=10)
    sleep_hours: Optional[float] = Field(None, ge=0, le=24)
    water_intake_liters: Optional[float] = Field(None, ge=0, le=10)
    medical_conditions: Optional[str] = None
    current_medications: Optional[str] = None
    injury_notes: Optional[str] = None


class HealthAssessmentResponse(BaseModel):
    id: int
    bmi: Optional[float]
    bmi_category: Optional[str]
    resting_heart_rate: Optional[int]
    blood_pressure_systolic: Optional[int]
    blood_pressure_diastolic: Optional[int]
    stress_level: Optional[int]
    sleep_hours: Optional[float]
    water_intake_liters: Optional[float]
    ai_recommendations: Optional[str]
    assessed_at: datetime

    class Config:
        from_attributes = True


class ProgressEntryCreate(BaseModel):
    weight_kg: Optional[float] = None
    body_fat_percent: Optional[float] = None
    muscle_mass_kg: Optional[float] = None
    chest_cm: Optional[float] = None
    waist_cm: Optional[float] = None
    hips_cm: Optional[float] = None
    workouts_completed: Optional[int] = 0
    calories_burned_week: Optional[float] = 0
    notes: Optional[str] = None


class ProgressEntryResponse(BaseModel):
    id: int
    weight_kg: Optional[float]
    body_fat_percent: Optional[float]
    muscle_mass_kg: Optional[float]
    workouts_completed: int
    calories_burned_week: float
    recorded_at: datetime

    class Config:
        from_attributes = True


class AROMIMessage(BaseModel):
    message: str
    context: Optional[str] = None  # travel, injury, mood


class AROMIResponse(BaseModel):
    reply: str
    updated_plan: Optional[dict] = None
    suggestions: Optional[list] = None
