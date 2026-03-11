import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.user import User
from app.models.nutrition import NutritionPlan, MealLog
from app.schemas.nutrition import NutritionPlanCreate, NutritionPlanResponse, MealLogCreate
from app.core.security import get_current_user
from app.services.groq_service import generate_nutrition_plan

router = APIRouter(prefix="/nutrition", tags=["Nutrition"])


@router.post("/generate", response_model=NutritionPlanResponse)
async def generate_plan(
    plan_req: NutritionPlanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user_profile = {
        "age": current_user.age,
        "weight_kg": current_user.weight_kg,
        "fitness_goal": current_user.fitness_goal,
    }

    allergies = plan_req.allergies or []
    if current_user.allergies:
        try:
            existing = json.loads(current_user.allergies)
            allergies = list(set(allergies + existing))
        except Exception:
            pass

    plan_data = generate_nutrition_plan(
        calorie_target=plan_req.calorie_target,
        diet_type=plan_req.diet_type,
        cuisine_preference=plan_req.cuisine_preference,
        allergies=allergies,
        user_profile=user_profile,
    )

    # Deactivate old plans
    db.query(NutritionPlan).filter(
        NutritionPlan.user_id == current_user.id,
        NutritionPlan.is_active == True
    ).update({"is_active": False})

    nutrition_plan = NutritionPlan(
        user_id=current_user.id,
        title=plan_data.get("title", "My Nutrition Plan"),
        calorie_target=plan_req.calorie_target,
        cuisine_preference=plan_req.cuisine_preference,
        diet_type=plan_req.diet_type,
        allergies=json.dumps(allergies),
        days_plan=json.dumps(plan_data),
        is_active=True,
    )
    db.add(nutrition_plan)
    db.commit()
    db.refresh(nutrition_plan)

    nutrition_plan.days_plan = plan_data
    return nutrition_plan


@router.get("/active", response_model=NutritionPlanResponse)
def get_active_plan(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    plan = db.query(NutritionPlan).filter(
        NutritionPlan.user_id == current_user.id,
        NutritionPlan.is_active == True
    ).first()

    if not plan:
        raise HTTPException(status_code=404, detail="No active nutrition plan found")

    plan.days_plan = json.loads(plan.days_plan) if isinstance(plan.days_plan, str) else plan.days_plan
    return plan


@router.post("/meals/log")
def log_meal(
    meal_data: MealLogCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    log = MealLog(
        plan_id=meal_data.plan_id,
        user_id=current_user.id,
        meal_name=meal_data.meal_name,
        calories=meal_data.calories,
        protein_g=meal_data.protein_g,
        carbs_g=meal_data.carbs_g,
        fat_g=meal_data.fat_g,
    )
    db.add(log)
    db.commit()
    return {"message": "Meal logged successfully"}


@router.get("/meals/today")
def get_today_meals(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from datetime import date
    today = date.today()
    logs = db.query(MealLog).filter(
        MealLog.user_id == current_user.id,
        MealLog.logged_at >= today,
    ).all()

    total = {
        "calories": sum(m.calories or 0 for m in logs),
        "protein_g": sum(m.protein_g or 0 for m in logs),
        "carbs_g": sum(m.carbs_g or 0 for m in logs),
        "fat_g": sum(m.fat_g or 0 for m in logs),
    }
    return {"meals": logs, "totals": total}
