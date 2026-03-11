from fastapi import APIRouter
from app.api.v1.endpoints import auth, users, workouts, nutrition, health, progress, aromi, calendar, charity

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(workouts.router)
api_router.include_router(nutrition.router)
api_router.include_router(health.router)
api_router.include_router(progress.router)
api_router.include_router(aromi.router)
api_router.include_router(calendar.router)
api_router.include_router(charity.router)
