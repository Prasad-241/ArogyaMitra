from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.user import User
from app.models.health import HealthAssessment
from app.schemas.health import HealthAssessmentCreate, HealthAssessmentResponse
from app.core.security import get_current_user
from app.services.groq_service import generate_health_recommendations

router = APIRouter(prefix="/health", tags=["Health Assessment"])


def calculate_bmi(weight_kg: float, height_cm: float) -> tuple:
    if not weight_kg or not height_cm:
        return None, None
    height_m = height_cm / 100
    bmi = round(weight_kg / (height_m ** 2), 1)
    if bmi < 18.5:
        category = "Underweight"
    elif bmi < 25:
        category = "Normal"
    elif bmi < 30:
        category = "Overweight"
    else:
        category = "Obese"
    return bmi, category


@router.post("/assess", response_model=HealthAssessmentResponse)
def create_assessment(
    data: HealthAssessmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    bmi, bmi_category = calculate_bmi(current_user.weight_kg, current_user.height_cm)

    health_data = {
        "bmi": bmi,
        "bmi_category": bmi_category,
        **data.model_dump(exclude_none=True),
    }

    ai_recommendations = generate_health_recommendations(health_data, {
        "age": current_user.age,
        "fitness_goal": current_user.fitness_goal,
    })

    assessment = HealthAssessment(
        user_id=current_user.id,
        bmi=bmi,
        bmi_category=bmi_category,
        resting_heart_rate=data.resting_heart_rate,
        blood_pressure_systolic=data.blood_pressure_systolic,
        blood_pressure_diastolic=data.blood_pressure_diastolic,
        stress_level=data.stress_level,
        sleep_hours=data.sleep_hours,
        water_intake_liters=data.water_intake_liters,
        medical_conditions=data.medical_conditions,
        current_medications=data.current_medications,
        injury_notes=data.injury_notes,
        ai_recommendations=ai_recommendations,
    )
    db.add(assessment)
    db.commit()
    db.refresh(assessment)
    return assessment


@router.get("/history", response_model=List[HealthAssessmentResponse])
def get_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(HealthAssessment).filter(
        HealthAssessment.user_id == current_user.id
    ).order_by(HealthAssessment.assessed_at.desc()).limit(10).all()


@router.get("/latest", response_model=HealthAssessmentResponse)
def get_latest(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    assessment = db.query(HealthAssessment).filter(
        HealthAssessment.user_id == current_user.id
    ).order_by(HealthAssessment.assessed_at.desc()).first()

    if not assessment:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="No health assessment found")

    return assessment
