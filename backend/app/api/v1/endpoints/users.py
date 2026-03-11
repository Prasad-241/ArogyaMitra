import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.user import User
from app.schemas.user import UserProfileUpdate, UserResponse
from app.core.security import get_current_user

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/profile", response_model=UserResponse)
def get_profile(current_user: User = Depends(get_current_user)):
    return current_user


@router.put("/profile", response_model=UserResponse)
def update_profile(
    updates: UserProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    update_data = updates.model_dump(exclude_none=True)

    # Serialize lists to JSON strings
    for field in ["dietary_restrictions", "allergies"]:
        if field in update_data:
            update_data[field] = json.dumps(update_data[field])

    for key, value in update_data.items():
        setattr(current_user, key, value)

    db.commit()
    db.refresh(current_user)
    return current_user


@router.get("/dashboard-stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from app.models.workout import WorkoutSession
    from app.models.progress import ProgressEntry

    sessions = db.query(WorkoutSession).filter(
        WorkoutSession.user_id == current_user.id,
        WorkoutSession.completed == True
    ).count()

    latest_progress = db.query(ProgressEntry).filter(
        ProgressEntry.user_id == current_user.id
    ).order_by(ProgressEntry.recorded_at.desc()).first()

    return {
        "workouts_completed": sessions,
        "charity_points": current_user.charity_points,
        "total_donations": current_user.total_donations,
        "current_weight": latest_progress.weight_kg if latest_progress else current_user.weight_kg,
        "target_weight": None,
        "streak_days": min(sessions, 30),
    }
