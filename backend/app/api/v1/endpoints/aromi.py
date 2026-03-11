from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.db.database import get_db
from app.models.user import User
from app.schemas.health import AROMIMessage, AROMIResponse
from app.core.security import get_current_user
from app.services.groq_service import chat_with_aromi, generate_workout_plan
from app.models.workout import WorkoutPlan
import json

router = APIRouter(prefix="/aromi", tags=["AROMI Coach"])

# In-memory conversation store per user (production: use Redis)
conversation_store: dict = {}


@router.post("/chat", response_model=AROMIResponse)
async def chat(
    msg: AROMIMessage,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user_id = current_user.id
    history = conversation_store.get(user_id, [])

    user_profile = {
        "full_name": current_user.full_name or current_user.username,
        "fitness_goal": current_user.fitness_goal,
        "fitness_level": current_user.fitness_level,
        "workout_preference": current_user.workout_preference,
        "age": current_user.age,
        "weight_kg": current_user.weight_kg,
    }

    result = chat_with_aromi(msg.message, user_profile, history)

    # Update conversation history
    history.append({"role": "user", "content": msg.message})
    history.append({"role": "assistant", "content": result["reply"]})
    conversation_store[user_id] = history[-12:]  # Keep last 6 exchanges

    updated_plan = None
    if result["plan_adjustment_needed"] and msg.context:
        # Generate adjusted plan
        adjusted = generate_workout_plan(
            fitness_goal=current_user.fitness_goal or "general_fitness",
            fitness_level=current_user.fitness_level or "beginner",
            workout_type=current_user.workout_preference or "home",
            duration_minutes=current_user.available_minutes or 30,
            user_profile=user_profile,
            context_override=msg.context,
        )
        updated_plan = adjusted

    return AROMIResponse(
        reply=result["reply"],
        updated_plan=updated_plan,
        suggestions=result.get("suggestions", []),
    )


@router.delete("/chat/reset")
def reset_conversation(current_user: User = Depends(get_current_user)):
    conversation_store.pop(current_user.id, None)
    return {"message": "Conversation reset"}
