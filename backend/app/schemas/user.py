from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


class UserCreate(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=8)
    full_name: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    age: Optional[int] = Field(None, ge=10, le=100)
    gender: Optional[str] = None
    height_cm: Optional[float] = Field(None, ge=50, le=300)
    weight_kg: Optional[float] = Field(None, ge=20, le=500)
    fitness_goal: Optional[str] = None
    fitness_level: Optional[str] = None
    workout_preference: Optional[str] = None
    available_minutes: Optional[int] = Field(None, ge=10, le=180)
    dietary_restrictions: Optional[List[str]] = None
    allergies: Optional[List[str]] = None
    medical_conditions: Optional[str] = None
    daily_calorie_target: Optional[int] = None


class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    full_name: Optional[str]
    age: Optional[int]
    gender: Optional[str]
    height_cm: Optional[float]
    weight_kg: Optional[float]
    fitness_goal: Optional[str]
    fitness_level: Optional[str]
    workout_preference: Optional[str]
    available_minutes: Optional[int]
    daily_calorie_target: Optional[int]
    charity_points: int
    total_donations: float
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
