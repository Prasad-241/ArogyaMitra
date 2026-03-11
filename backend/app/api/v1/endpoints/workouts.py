import json
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.db.database import get_db
from app.models.user import User
from app.models.workout import WorkoutPlan, WorkoutSession
from app.schemas.workout import WorkoutPlanCreate, WorkoutPlanResponse, WorkoutSessionCreate, WorkoutSessionResponse
from app.core.security import get_current_user
from app.services.groq_service import generate_workout_plan
from app.services.youtube_service import enrich_workout_with_videos

router = APIRouter(prefix="/workouts", tags=["Workouts"])


@router.post("/generate", response_model=WorkoutPlanResponse)
async def generate_plan(
    plan_req: WorkoutPlanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user_profile = {
        "age": current_user.age,
        "weight_kg": current_user.weight_kg,
        "height_cm": current_user.height_cm,
        "fitness_goal": plan_req.fitness_goal,
        "fitness_level": plan_req.fitness_level,
        "injury_notes": "",
    }

    plan_data = generate_workout_plan(
        fitness_goal=plan_req.fitness_goal,
        fitness_level=plan_req.fitness_level,
        workout_type=plan_req.workout_type,
        duration_minutes=plan_req.duration_minutes,
        user_profile=user_profile,
        context_override=plan_req.context_override,
    )

    # Enrich with YouTube videos
    plan_data = await enrich_workout_with_videos(plan_data)

    # Deactivate old plans
    db.query(WorkoutPlan).filter(
        WorkoutPlan.user_id == current_user.id,
        WorkoutPlan.is_active == True
    ).update({"is_active": False})

    workout_plan = WorkoutPlan(
        user_id=current_user.id,
        title=plan_data.get("title", "My Workout Plan"),
        goal=plan_req.fitness_goal,
        fitness_level=plan_req.fitness_level,
        workout_type=plan_req.workout_type,
        duration_minutes=plan_req.duration_minutes,
        days_plan=json.dumps(plan_data),
        context_override=plan_req.context_override,
        is_active=True,
    )
    db.add(workout_plan)
    db.commit()
    db.refresh(workout_plan)

    workout_plan.days_plan = plan_data
    return workout_plan


@router.get("/active", response_model=WorkoutPlanResponse)
def get_active_plan(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    plan = db.query(WorkoutPlan).filter(
        WorkoutPlan.user_id == current_user.id,
        WorkoutPlan.is_active == True
    ).first()

    if not plan:
        raise HTTPException(status_code=404, detail="No active workout plan found")

    plan.days_plan = json.loads(plan.days_plan) if isinstance(plan.days_plan, str) else plan.days_plan
    return plan


@router.get("/history", response_model=List[WorkoutPlanResponse])
def get_plan_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    plans = db.query(WorkoutPlan).filter(
        WorkoutPlan.user_id == current_user.id
    ).order_by(WorkoutPlan.created_at.desc()).limit(10).all()

    for plan in plans:
        plan.days_plan = json.loads(plan.days_plan) if isinstance(plan.days_plan, str) else plan.days_plan

    return plans


@router.post("/sessions/complete", response_model=WorkoutSessionResponse)
def complete_session(
    session_data: WorkoutSessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session = WorkoutSession(
        plan_id=session_data.plan_id,
        user_id=current_user.id,
        day_number=session_data.day_number,
        completed=True,
        exercises_done=json.dumps(session_data.exercises_done or []),
        duration_actual=session_data.duration_actual,
        calories_burned=session_data.calories_burned,
        notes=session_data.notes,
        completed_at=datetime.utcnow(),
    )
    db.add(session)

    # Award charity points (10 points per completed workout)
    current_user.charity_points = (current_user.charity_points or 0) + 10

    db.commit()
    db.refresh(session)
    return session


@router.get("/sessions", response_model=List[WorkoutSessionResponse])
def get_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(WorkoutSession).filter(
        WorkoutSession.user_id == current_user.id
    ).order_by(WorkoutSession.completed_at.desc()).limit(30).all()
