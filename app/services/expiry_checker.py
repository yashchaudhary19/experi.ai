from datetime import datetime
import logging
from app.services.telegram_service import send_telegram_message
from app.services.recipe_service import generate_recipe
from app.models.product_model import Product
from app.models.user_model import User
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)

def check_expiry(db: Session, products):
    """
    Checks if products expire within 2 days and triggers telegram alerts
    if the product owner has configured a Telegram Chat ID.
    Uses Google Gemini for creative waste-reduction tips.
    """
    today = datetime.today().date()
    logger.info(f"Checking expiry for {len(products)} products...")
    
    found_any = False
    for product in products:
        days_left = (product.expiry_date - today).days
        logger.debug(f"Product {product.name}: {days_left} days left.")

        if 0 <= days_left <= 2:
            found_any = True
            try:
                logger.info(f"Product {product.name} is expiring soon! Generating Gemini recommendations...")
                
                # Get dynamic recommendation from Gemini (now Groq)
                ai_advice = generate_recipe(product.name, days_left)
                
                # Format the full telegram message based on the AI's structured output
                if isinstance(ai_advice, dict):
                    alert = ai_advice.get("alert_message", f"🚨 *URGENT:* {product.name} is expiring!")
                    insight = ai_advice.get("chef_insight", "")
                    tip = ai_advice.get("sustainability_tip", "")
                    
                    message = f"{alert}\n\n"
                    if insight:
                        message += f"👨‍🍳 _Chef's Insight:_ {insight}\n\n"
                    
                    message += "*3 QUICK RECIPES:*\n"
                    for i, r in enumerate(ai_advice.get("recipes", []), 1):
                        title = r.get("title", "Recipe")
                        desc = r.get("description", "")
                        message += f"{i}. *{title}* - {desc}\n"
                    
                    if tip:
                        message += f"\n🌱 _Sustainability Tip:_ {tip}"
                else:
                    # Fallback if advice is just a string
                    message = f"🚨 *EXPIRY ALERT* 🚨\n\n{ai_advice}"
                
                # Fetch user to get chat_id
                user = db.query(User).filter(User.id == product.owner_id).first()
                if not user or not user.telegram_chat_id:
                    logger.warning(f"Skipping Telegram alert for {product.name}; user {product.owner_id} has no telegram_chat_id.")
                    continue

                # Send via telegram
                success = send_telegram_message(user.telegram_chat_id, message)
                if success:
                    logger.info(f"Sent Telegram alert for {product.name} to user {user.username}.")
                else:
                    logger.error(f"Failed to send Telegram alert for {product.name}.")
            except Exception as e:
                logger.error(f"Error checking expiry for {product.name}: {e}")
    
    if not found_any:
        logger.info("No expiring products found in the 2-day window.")
    return found_any
