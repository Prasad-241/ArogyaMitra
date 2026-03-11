from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from datetime import datetime
from app.db.database import Base


class CharityDonation(Base):
    __tablename__ = "charity_donations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    points_used = Column(Integer)
    amount_usd = Column(Float)
    charity_name = Column(String(200))
    charity_cause = Column(String(300))
    trigger = Column(String(200))
    donated_at = Column(DateTime, default=datetime.utcnow)
