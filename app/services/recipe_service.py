from sqlalchemy.orm import Session
from datetime import date, timedelta
from app.models.product_model import Product
from app.config.groq_config import client
import logging

logger = logging.getLogger(__name__)

def generate_recipe(product_name, days_left):
    """
    Core Groq recipe generation logic as specified in Stage 4.
    """
    if not client:
        return f"⚠ {product_name} expires soon. Use it to avoid waste!"

    urgency_directive = (
        "CRITICAL ALERT: Product expires TODAY. Focus on immediate, low-effort, maximum-impact consumption. No time for slow prep." if days_left == 0 else
        "URGENT: Expires TOMORROW. Focus on 10-15 minute cleanup meals to clear inventory." if days_left == 1 else
        "ACTION REQUIRED: Expires in 2 days. Suggest efficient prep-ahead meals or quick snacks." if days_left == 2 else
        "CULINARY OPPORTUNITY: Expires in 3 days. Suggest creative, chef-quality recipes that highlight the ingredient's best qualities."
    )

    prompt = f"""
    You are a Michelin-star Executive Chef and a Zero-Waste Sustainability Expert.
    Goal: Transform {product_name} (expiring in {days_left} days) into culinary gold.
    
    Directive: {urgency_directive}

    Return a JSON object with this EXACT schema:
    {{
      "alert_message": "A bold, emoji-led warning (e.g. 🚨 CHEF ALERT: Use your [Product] now!)",
      "chef_insight": "A 1-sentence expert tip on the ingredient's flavor profile or professional storage hack.",
      "recipes": [
        {{
          "title": "Creative Recipe Title",
          "description": "1-sentence culinary description.",
          "ingredients": ["ingredient 1", "ingredient 2", "ingredient 3"]
        }},
        ... (exactly 3 recipes)
      ],
      "sustainability_tip": "An advanced technique to use scraps or extend flavor."
    }}

    Constraints:
    - Language: Professional, authoritative, and encouraging.
    - No generic advice; be specific to {product_name}.
    - Recipes must be: Under 15 minutes total prep/cook time, use common pantry ingredients, and be extremely beginner-friendly.
    - Return ONLY the JSON object.
    """

    try:
        # Use JSON mode for reliable parsing with Groq
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"},
            temperature=0.6,
        )
        import json
        return json.loads(completion.choices[0].message.content)
    except Exception as e:
        logger.error(f"Error calling Groq API: {e}")
        # Return a fallback structured object
        return {
            "alert_message": f"⚠ {product_name} expires in {days_left} day(s)!",
            "chef_insight": f"Always keep {product_name} in a cool, dry place to maintain its essence.",
            "recipes": [
                {"title": f"Quick {product_name} Sauté", "description": "A fast way to enjoy the flavor.", "ingredients": [product_name, "Garlic", "Olive Oil", "Salt"]},
                {"title": f"Roasted {product_name}", "description": "Enhances the natural sugars.", "ingredients": [product_name, "Thyme", "Black Pepper", "Butter"]},
                {"title": f"Chef's {product_name} Hash", "description": "Perfect for a zero-waste breakfast.", "ingredients": [product_name, "Potato", "Onion", "Paprika"]}
            ],
            "sustainability_tip": "Compost any inedible remains to close the loop."
        }

def get_recipe_suggestions_for_user(db: Session, user_id: int):
    """
    Finds the most urgent expiring product for the user and generates
    creative AI recipe recommendations using Google Gemini.
    """
    today = date.today()
    threshold = today + timedelta(days=3)
    
    urgent_product = db.query(Product).filter(
        Product.owner_id == user_id,
        Product.expiry_date <= threshold
    ).order_by(Product.expiry_date.asc()).first()
    
    if not urgent_product:
        return {
            "ingredient": None,
            "message": "Great news! You don't have any products expiring in the next 3 days."
        }
    
    days_left = (urgent_product.expiry_date - today).days
    ai_message = generate_recipe(urgent_product.name, days_left)
    
    return {
        "ingredient": urgent_product.name,
        "days_left": days_left,
        "expiry_date": urgent_product.expiry_date,
        "ai_recommendation": ai_message
    }
