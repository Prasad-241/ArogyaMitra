from pydantic import BaseModel, Field
from typing import Optional, List, Any
from datetime import datetime


class MealItem(BaseModel):
    name: str
    calories: float
    protein_g: float
    carbs_g: float
    fat_g: float
    recipe_url: Optional[str] = None
    ingredients: Optional[List[str]] = None
    preparation_time_min: Optional[int] = None


class DayMealPlan(BaseModel):
    day: int
    breakfast: MealItem
    mid_morning_snack: Optional[MealItem] = None
    lunch: MealItem
    evening_snack: Optional[MealItem] = None
    dinner: MealItem
    total_calories: float
    total_protein_g: float
    total_carbs_g: float
    total_fat_g: float
    hydration_tip: Optional[str] = None


class NutritionPlanCreate(BaseModel):
    calorie_target: int = Field(..., ge=1000, le=5000)
    cuisine_preference: str = "Indian"
    diet_type: str = "vegetarian"
    allergies: Optional[List[str]] = None


class NutritionPlanResponse(BaseModel):
    id: int
    title: str
    calorie_target: Optional[int]
    cuisine_preference: Optional[str]
    diet_type: Optional[str]
    days_plan: Any
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class MealLogCreate(BaseModel):
    plan_id: int
    meal_name: str
    calories: float
    protein_g: float
    carbs_g: float
    fat_g: float
