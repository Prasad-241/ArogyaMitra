import json
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from datetime import datetime

from app.db.database import get_db
from app.models.user import User
from app.models.workout import WorkoutPlan
from app.core.security import get_current_user
from app.services import calendar_service
from app.core.config import settings

router = APIRouter(prefix="/calendar", tags=["Google Calendar"])


@router.get("/auth-url")
def get_auth_url(current_user: User = Depends(get_current_user)):
    if not settings.GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=503, detail="Google Calendar not configured")
    url = calendar_service.get_auth_url()
    return {"auth_url": url}


@router.get("/callback")
def oauth_callback(
    code: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    token_data = calendar_service.exchange_code_for_token(code)
    current_user.google_calendar_token = json.dumps(token_data)
    db.commit()
    return {"message": "Google Calendar connected successfully"}


@router.post("/sync-workout/{plan_id}")
def sync_workout(
    plan_id: int,
    start_date: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not current_user.google_calendar_token:
        raise HTTPException(status_code=400, detail="Google Calendar not connected")

    plan = db.query(WorkoutPlan).filter(
        WorkoutPlan.id == plan_id,
        WorkoutPlan.user_id == current_user.id
    ).first()

    if not plan:
        raise HTTPException(status_code=404, detail="Workout plan not found")

    token_data = json.loads(current_user.google_calendar_token)
    plan_data = json.loads(plan.days_plan) if isinstance(plan.days_plan, str) else plan.days_plan
    start = datetime.fromisoformat(start_date) if start_date else datetime.now()

    event_ids = calendar_service.sync_workout_to_calendar(token_data, plan_data, start)

    return {"message": f"Synced {len(event_ids)} workout sessions to Google Calendar", "event_ids": event_ids}
