from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.db.database import get_db
from app.models.user import User
from app.models.charity import CharityDonation
from app.core.security import get_current_user

router = APIRouter(prefix="/charity", tags=["Charity Gamification"])

CHARITIES = [
    {"name": "Akshaya Patra Foundation", "cause": "Feeding underprivileged children in India"},
    {"name": "CRY - Child Rights and You", "cause": "Child welfare and education"},
    {"name": "HelpAge India", "cause": "Supporting elderly citizens"},
    {"name": "GiveIndia", "cause": "Transparent donations to verified NGOs"},
]

POINTS_PER_RUPEE = 100  # 100 points = ₹1 donation


class DonateRequest(BaseModel):
    points: int
    charity_name: str


@router.get("/charities")
def get_charities():
    return {"charities": CHARITIES}


@router.post("/donate")
def donate(
    req: DonateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.charity_points < req.points:
        raise HTTPException(status_code=400, detail="Insufficient charity points")

    charity = next((c for c in CHARITIES if c["name"] == req.charity_name), None)
    if not charity:
        raise HTTPException(status_code=404, detail="Charity not found")

    amount = round(req.points / POINTS_PER_RUPEE, 2)

    donation = CharityDonation(
        user_id=current_user.id,
        points_used=req.points,
        amount_usd=amount,
        charity_name=req.charity_name,
        charity_cause=charity["cause"],
        trigger="manual_donation",
    )
    db.add(donation)

    current_user.charity_points -= req.points
    current_user.total_donations = (current_user.total_donations or 0) + amount

    db.commit()

    return {
        "message": f"Successfully donated ₹{amount} to {req.charity_name}",
        "remaining_points": current_user.charity_points,
        "total_donated": current_user.total_donations,
    }


@router.get("/my-donations")
def get_donations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    donations = db.query(CharityDonation).filter(
        CharityDonation.user_id == current_user.id
    ).order_by(CharityDonation.donated_at.desc()).all()

    return {
        "points_balance": current_user.charity_points,
        "total_donated": current_user.total_donations,
        "donations": donations,
    }
