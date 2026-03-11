from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.user import User
from app.models.progress import ProgressEntry, CharityEntry
from app.schemas.health import ProgressEntryCreate, ProgressEntryResponse
from app.core.security import get_current_user

router = APIRouter(prefix="/progress", tags=["Progress"])


@router.post("/log", response_model=ProgressEntryResponse)
def log_progress(
    data: ProgressEntryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    entry = ProgressEntry(
        user_id=current_user.id,
        **data.model_dump(exclude_none=True),
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.get("/history", response_model=List[ProgressEntryResponse])
def get_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(ProgressEntry).filter(
        ProgressEntry.user_id == current_user.id
    ).order_by(ProgressEntry.recorded_at.desc()).limit(30).all()


@router.get("/analytics")
def get_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from app.models.workout import WorkoutSession

    entries = db.query(ProgressEntry).filter(
        ProgressEntry.user_id == current_user.id
    ).order_by(ProgressEntry.recorded_at).all()

    sessions = db.query(WorkoutSession).filter(
        WorkoutSession.user_id == current_user.id,
        WorkoutSession.completed == True,
    ).count()

    weight_trend = [
        {"date": str(e.recorded_at.date()), "weight": e.weight_kg}
        for e in entries if e.weight_kg
    ]

    calories_trend = [
        {"date": str(e.recorded_at.date()), "calories": e.calories_burned_week}
        for e in entries if e.calories_burned_week
    ]

    return {
        "total_workouts": sessions,
        "weight_trend": weight_trend,
        "calories_trend": calories_trend,
        "charity_points": current_user.charity_points,
        "streak": min(sessions, 30),
    }
