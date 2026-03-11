import json
from datetime import datetime, timedelta
from typing import Optional
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from app.core.config import settings

SCOPES = ["https://www.googleapis.com/auth/calendar"]


def get_auth_url() -> str:
    """Get Google OAuth authorization URL."""
    from google_auth_oauthlib.flow import Flow

    flow = Flow.from_client_config(
        {
            "web": {
                "client_id": settings.GOOGLE_CLIENT_ID,
                "client_secret": settings.GOOGLE_CLIENT_SECRET,
                "redirect_uris": [settings.GOOGLE_REDIRECT_URI],
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
            }
        },
        scopes=SCOPES,
    )
    flow.redirect_uri = settings.GOOGLE_REDIRECT_URI
    auth_url, _ = flow.authorization_url(prompt="consent")
    return auth_url


def exchange_code_for_token(code: str) -> dict:
    """Exchange auth code for credentials."""
    from google_auth_oauthlib.flow import Flow

    flow = Flow.from_client_config(
        {
            "web": {
                "client_id": settings.GOOGLE_CLIENT_ID,
                "client_secret": settings.GOOGLE_CLIENT_SECRET,
                "redirect_uris": [settings.GOOGLE_REDIRECT_URI],
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
            }
        },
        scopes=SCOPES,
    )
    flow.redirect_uri = settings.GOOGLE_REDIRECT_URI
    flow.fetch_token(code=code)
    creds = flow.credentials
    return {
        "token": creds.token,
        "refresh_token": creds.refresh_token,
        "token_uri": creds.token_uri,
        "client_id": creds.client_id,
        "client_secret": creds.client_secret,
        "scopes": list(creds.scopes),
    }


def sync_workout_to_calendar(token_data: dict, workout_plan: dict, start_date: datetime) -> list:
    """Sync a 7-day workout plan to Google Calendar."""
    creds = Credentials(
        token=token_data["token"],
        refresh_token=token_data.get("refresh_token"),
        token_uri=token_data.get("token_uri", "https://oauth2.googleapis.com/token"),
        client_id=token_data.get("client_id"),
        client_secret=token_data.get("client_secret"),
        scopes=token_data.get("scopes", SCOPES),
    )

    service = build("calendar", "v3", credentials=creds)
    event_ids = []

    for day_data in workout_plan.get("days", []):
        day_num = day_data.get("day", 1)
        event_date = start_date + timedelta(days=day_num - 1)

        if day_data.get("focus", "").lower() == "rest":
            continue

        exercises_text = "\n".join(
            [f"• {ex['name']} - {ex.get('sets', '')}x{ex.get('reps', '')}" for ex in day_data.get("exercises", [])]
        )

        event = {
            "summary": f"🏋️ ArogyaMitra: {day_data.get('title', f'Day {day_num}')}",
            "description": f"Focus: {day_data.get('focus', '')}\n\n{exercises_text}\n\nTip: {day_data.get('tip', '')}",
            "start": {
                "dateTime": event_date.replace(hour=7, minute=0, second=0).isoformat(),
                "timeZone": "Asia/Kolkata",
            },
            "end": {
                "dateTime": (event_date.replace(hour=7, minute=0, second=0) + timedelta(minutes=day_data.get("total_duration_minutes", 30))).isoformat(),
                "timeZone": "Asia/Kolkata",
            },
            "reminders": {"useDefault": False, "overrides": [{"method": "popup", "minutes": 30}]},
        }

        created = service.events().insert(calendarId="primary", body=event).execute()
        event_ids.append(created.get("id"))

    return event_ids
