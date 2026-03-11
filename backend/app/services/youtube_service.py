import httpx
from app.core.config import settings


async def search_exercise_video(exercise_name: str, fitness_level: str = "beginner") -> str:
    """Search YouTube for exercise demonstration video and return URL."""
    if not settings.YOUTUBE_API_KEY:
        return f"https://www.youtube.com/results?search_query={exercise_name.replace(' ', '+')}+tutorial"

    query = f"{exercise_name} {fitness_level} exercise tutorial"
    url = "https://www.googleapis.com/youtube/v3/search"
    params = {
        "part": "snippet",
        "q": query,
        "type": "video",
        "videoCategoryId": "17",  # Sports
        "maxResults": 1,
        "key": settings.YOUTUBE_API_KEY,
        "safeSearch": "strict",
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params, timeout=10.0)
            data = response.json()
            if data.get("items"):
                video_id = data["items"][0]["id"]["videoId"]
                return f"https://www.youtube.com/watch?v={video_id}"
    except Exception:
        pass

    return f"https://www.youtube.com/results?search_query={exercise_name.replace(' ', '+')}+tutorial"


async def enrich_workout_with_videos(days_plan: dict) -> dict:
    """Add YouTube video links to each exercise in the plan."""
    if not days_plan.get("days"):
        return days_plan

    for day in days_plan["days"]:
        for exercise in day.get("exercises", []):
            if not exercise.get("youtube_url"):
                exercise["youtube_url"] = await search_exercise_video(exercise["name"])

    return days_plan
