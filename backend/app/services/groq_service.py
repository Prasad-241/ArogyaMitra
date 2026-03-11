import json
from groq import Groq
from app.core.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)
MODEL = "llama-3.3-70b-versatile"


def _chat(messages: list, temperature: float = 0.7) -> str:
    response = client.chat.completions.create(
        model=MODEL,
        messages=messages,
        temperature=temperature,
        max_tokens=4096,
    )
    return response.choices[0].message.content


def generate_workout_plan(
    fitness_goal: str,
    fitness_level: str,
    workout_type: str,
    duration_minutes: int,
    user_profile: dict,
    context_override: str = None,
) -> dict:
    context_note = ""
    if context_override == "travel":
        context_note = "The user is traveling. Replace all gym/equipment exercises with travel-friendly bodyweight exercises. Include walking, stretching, and mobility work."
    elif context_override == "injury":
        context_note = f"The user has an injury: {user_profile.get('injury_notes', 'general')}. Provide low-impact, safe alternatives and include recovery exercises."
    elif context_override == "low_energy":
        context_note = "The user has low energy today. Reduce intensity by 30% and focus on lighter, restorative movements."

    prompt = f"""You are ArogyaMitra's expert fitness coach. Generate a complete 7-day personalized workout plan.

User Profile:
- Goal: {fitness_goal}
- Fitness Level: {fitness_level}
- Workout Type: {workout_type} (home/gym/outdoor)
- Daily Duration: {duration_minutes} minutes
- Age: {user_profile.get('age', 'N/A')}
- Weight: {user_profile.get('weight_kg', 'N/A')} kg
- Height: {user_profile.get('height_cm', 'N/A')} cm
{f'- Special Context: {context_note}' if context_note else ''}

Return ONLY a valid JSON object with this exact structure:
{{
  "title": "7-Day {fitness_goal.replace('_', ' ').title()} Plan",
  "days": [
    {{
      "day": 1,
      "title": "Day 1: Focus Area",
      "focus": "muscle group or focus",
      "warmup": ["5-min light jog", "arm circles"],
      "exercises": [
        {{
          "name": "Push-Ups",
          "sets": 3,
          "reps": "12-15",
          "rest_seconds": 60,
          "instructions": "Keep core tight, lower to 90 degrees",
          "muscle_group": "chest, triceps"
        }}
      ],
      "cooldown": ["stretch 1", "stretch 2"],
      "tip": "motivational daily tip",
      "total_duration_minutes": {duration_minutes}
    }}
  ]
}}

Include exactly 7 days. Day 7 should be active recovery/rest. Make it realistic and motivating."""

    content = _chat([{"role": "user", "content": prompt}])

    # Clean JSON
    content = content.strip()
    if content.startswith("```"):
        content = content.split("```")[1]
        if content.startswith("json"):
            content = content[4:]
    content = content.strip().rstrip("```")

    try:
        return json.loads(content)
    except json.JSONDecodeError:
        # Fallback minimal plan
        return {
            "title": f"7-Day {fitness_goal} Plan",
            "days": [{"day": i, "title": f"Day {i}", "focus": "Full Body", "warmup": ["5-min walk"], "exercises": [{"name": "Jumping Jacks", "sets": 3, "reps": "20", "rest_seconds": 30}], "cooldown": ["Stretch"], "tip": "Stay hydrated!", "total_duration_minutes": duration_minutes} for i in range(1, 8)]
        }


def generate_nutrition_plan(
    calorie_target: int,
    diet_type: str,
    cuisine_preference: str,
    allergies: list,
    user_profile: dict,
) -> dict:
    allergy_str = ", ".join(allergies) if allergies else "none"

    prompt = f"""You are ArogyaMitra's expert nutritionist. Generate a complete 7-day meal plan.

User Requirements:
- Daily Calorie Target: {calorie_target} kcal
- Diet Type: {diet_type}
- Cuisine Preference: {cuisine_preference}
- Allergies/Restrictions: {allergy_str}
- Age: {user_profile.get('age', 'N/A')}
- Weight: {user_profile.get('weight_kg', 'N/A')} kg
- Fitness Goal: {user_profile.get('fitness_goal', 'general_fitness')}

Return ONLY a valid JSON object:
{{
  "title": "7-Day {cuisine_preference} {diet_type.title()} Plan",
  "days": [
    {{
      "day": 1,
      "breakfast": {{
        "name": "Oatmeal with berries",
        "calories": 350,
        "protein_g": 12,
        "carbs_g": 60,
        "fat_g": 8,
        "ingredients": ["1 cup oats", "1/2 cup berries", "1 tbsp honey"],
        "preparation_time_min": 10
      }},
      "mid_morning_snack": {{"name": "Snack", "calories": 150, "protein_g": 5, "carbs_g": 20, "fat_g": 5}},
      "lunch": {{"name": "Lunch", "calories": 550, "protein_g": 25, "carbs_g": 70, "fat_g": 15, "ingredients": [], "preparation_time_min": 20}},
      "evening_snack": {{"name": "Snack", "calories": 150, "protein_g": 5, "carbs_g": 20, "fat_g": 5}},
      "dinner": {{"name": "Dinner", "calories": 500, "protein_g": 30, "carbs_g": 50, "fat_g": 15, "ingredients": [], "preparation_time_min": 25}},
      "total_calories": {calorie_target},
      "total_protein_g": 80,
      "total_carbs_g": 220,
      "total_fat_g": 48,
      "hydration_tip": "Drink 8 glasses of water today"
    }}
  ]
}}

Generate all 7 days with {cuisine_preference} cuisine. Ensure no {allergy_str} ingredients. Target exactly {calorie_target} calories per day."""

    content = _chat([{"role": "user", "content": prompt}])
    content = content.strip()
    if content.startswith("```"):
        content = content.split("```")[1]
        if content.startswith("json"):
            content = content[4:]
    content = content.strip().rstrip("```")

    try:
        return json.loads(content)
    except json.JSONDecodeError:
        return {"title": f"7-Day Plan", "days": []}


def generate_health_recommendations(health_data: dict, user_profile: dict) -> str:
    prompt = f"""You are ArogyaMitra's health coach. Analyze this health assessment and provide personalized recommendations.

Health Data:
- BMI: {health_data.get('bmi', 'N/A')} ({health_data.get('bmi_category', 'N/A')})
- Resting Heart Rate: {health_data.get('resting_heart_rate', 'N/A')} bpm
- Blood Pressure: {health_data.get('blood_pressure_systolic', 'N/A')}/{health_data.get('blood_pressure_diastolic', 'N/A')} mmHg
- Stress Level: {health_data.get('stress_level', 'N/A')}/10
- Sleep: {health_data.get('sleep_hours', 'N/A')} hours
- Water Intake: {health_data.get('water_intake_liters', 'N/A')} liters
- Medical Conditions: {health_data.get('medical_conditions', 'None')}
- Age: {user_profile.get('age', 'N/A')}

Provide 5-7 specific, actionable health recommendations in a friendly tone. Include sleep, hydration, stress management, and fitness tips relevant to their data."""

    return _chat([{"role": "user", "content": prompt}])


def chat_with_aromi(message: str, user_profile: dict, conversation_history: list = None) -> dict:
    system_prompt = """You are AROMI, ArogyaMitra's intelligent AI wellness coach. You are friendly, motivating, and highly knowledgeable about fitness and nutrition.

Your capabilities:
- Adjust workout plans for travel, injuries, mood, or time constraints
- Suggest healthy meal alternatives for any situation
- Provide real-time motivation and accountability
- Offer evidence-based fitness and nutrition advice
- Track progress and celebrate achievements

Always:
- Be warm, encouraging, and personalized
- Give specific, actionable advice
- Detect if the user needs a plan adjustment (travel, injury, mood) and mention it
- Keep responses concise but helpful (2-4 paragraphs max)

User Profile:
- Name: {name}
- Goal: {goal}
- Fitness Level: {level}
- Workout Preference: {pref}
""".format(
        name=user_profile.get("full_name", "there"),
        goal=user_profile.get("fitness_goal", "general_fitness"),
        level=user_profile.get("fitness_level", "beginner"),
        pref=user_profile.get("workout_preference", "home"),
    )

    messages = [{"role": "system", "content": system_prompt}]
    if conversation_history:
        messages.extend(conversation_history[-6:])  # Keep last 3 exchanges
    messages.append({"role": "user", "content": message})

    reply = _chat(messages, temperature=0.8)

    # Detect if plan adjustment needed
    plan_adjustment_needed = any(
        keyword in message.lower()
        for keyword in ["traveling", "travel", "injured", "injury", "tired", "sick", "busy", "no time"]
    )

    return {
        "reply": reply,
        "plan_adjustment_needed": plan_adjustment_needed,
        "suggestions": [],
    }
