from pydantic import BaseModel, Field
from typing import Optional, List, Any, Dict
from datetime import datetime


class ExerciseItem(BaseModel):
    name: str
    sets: Optional[int] = None
    reps: Optional[str] = None
    duration_seconds: Optional[int] = None
    rest_seconds: Optional[int] = None
    youtube_url: Optional[str] = None
    instructions: Optional[str] = None
    muscle_group: Optional[str] = None


class WorkoutDay(BaseModel):
    day: int
    title: str
    focus: str
    warmup: List[str]
    exercises: List[ExerciseItem]
    cooldown: List[str]
    tip: Optional[str] = None
    total_duration_minutes: int


class WorkoutPlanCreate(BaseModel):
    fitness_goal: str
    fitness_level: str
    workout_type: str = "home"
    duration_minutes: int = Field(30, ge=10, le=120)
    context_override: Optional[str] = None  # "travel", "injury", "low_energy"


class WorkoutPlanResponse(BaseModel):
    id: int
    title: str
    goal: Optional[str]
    fitness_level: Optional[str]
    workout_type: Optional[str]
    duration_minutes: Optional[int]
    days_plan: Any
    is_active: bool
    context_override: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class WorkoutSessionCreate(BaseModel):
    plan_id: int
    day_number: int
    exercises_done: Optional[List[str]] = None
    duration_actual: Optional[int] = None
    calories_burned: Optional[float] = None
    notes: Optional[str] = None


class WorkoutSessionResponse(BaseModel):
    id: int
    plan_id: int
    day_number: int
    completed: bool
    duration_actual: Optional[int]
    calories_burned: Optional[float]
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True
