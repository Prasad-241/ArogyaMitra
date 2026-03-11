import httpx
from app.core.config import settings


async def get_recipe_details(meal_name: str, diet: str = "vegetarian") -> dict:
    """Fetch recipe details from Spoonacular API."""
    if not settings.SPOONACULAR_API_KEY:
        return {}

    search_url = "https://api.spoonacular.com/recipes/complexSearch"
    params = {
        "query": meal_name,
        "diet": diet,
        "number": 1,
        "addRecipeInformation": True,
        "addRecipeNutrition": True,
        "apiKey": settings.SPOONACULAR_API_KEY,
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(search_url, params=params, timeout=10.0)
            data = response.json()
            if data.get("results"):
                recipe = data["results"][0]
                return {
                    "recipe_url": recipe.get("sourceUrl", ""),
                    "image_url": recipe.get("image", ""),
                    "preparation_time_min": recipe.get("readyInMinutes", 20),
                    "instructions": recipe.get("summary", ""),
                }
    except Exception:
        pass

    return {}


async def get_nutrition_info(ingredient: str) -> dict:
    """Get nutritional information for an ingredient."""
    if not settings.SPOONACULAR_API_KEY:
        return {}

    url = "https://api.spoonacular.com/food/ingredients/search"
    params = {
        "query": ingredient,
        "number": 1,
        "apiKey": settings.SPOONACULAR_API_KEY,
    }

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params, timeout=10.0)
            data = response.json()
            if data.get("results"):
                return data["results"][0]
    except Exception:
        pass

    return {}
