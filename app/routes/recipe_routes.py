from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.jwt_handler import get_current_user
from app.models.user_model import User
from app.services.recipe_service import get_recipe_suggestions_for_user, generate_recipe

router = APIRouter(prefix="/recipes", tags=["AI Recipe Recommendations"])

@router.get("/recommendations")
def get_recipe_recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    AI-powered recipe suggestions based on your expiring items.
    """
    suggestions = get_recipe_suggestions_for_user(db, current_user.id)
    return suggestions

@router.get("/{product}")
def get_recipes(product: str):
    """
    Generic recipe generation for a specific product name.
    """
    result = generate_recipe(product, 1) # Default to 1 day for standalone query
    return {
        "product": product,
        "recipe_suggestion": result
    }
