import os
import requests
import logging
from sqlalchemy.orm import Session
from app.models.user_model import User
from app.models.product_model import Product
from app.services.telegram_service import BOT_TOKEN, send_telegram_message
from app.services.expiry_checker import check_expiry

logger = logging.getLogger(__name__)

# Track the last update ID to prevent processing the same message twice.
_last_update_id = None
_initial_poll_done = False

def poll_telegram_updates(db: Session):
    """
    Polls the Telegram getUpdates endpoint for new messages.
    If it encounters `/start <username_or_email>`, it links the user's chat_id.
    """
    global _last_update_id, _initial_poll_done
    
    if not BOT_TOKEN or BOT_TOKEN == "your_bot_token_here":
        return

    url = f"https://api.telegram.org/bot{BOT_TOKEN}/getUpdates"
    
    # On first run, we just want to get the latest update_id to start from "now"
    # and avoid processing historical messages (duplicate prevention on reload).
    if not _initial_poll_done:
        try:
            response = requests.get(url, params={"limit": 1}, timeout=10)
            if response.status_code == 200:
                data = response.json()
                results = data.get("result", [])
                if results:
                    _last_update_id = results[-1].get("update_id")
                    logger.info(f"Telegram poller primed. Last update ID: {_last_update_id}")
                _initial_poll_done = True
        except Exception as e:
            logger.error(f"Failed to prime Telegram poller: {e}")
            return

    # Use long polling (timeout) and offset to only get new messages
    params = {"timeout": 10}
    if _last_update_id:
        params["offset"] = _last_update_id + 1

    try:
        response = requests.get(url, params=params, timeout=15)
        response.raise_for_status()
        data = response.json()
        
        if not data.get("ok"):
            logger.error(f"Telegram polling failed: {data.get('description')}")
            return
            
        updates = data.get("result", [])
        
        for update in updates:
            # Update the last_update_id
            update_id = update.get("update_id")
            if update_id:
                _last_update_id = update_id

            message = update.get("message")
            if not message:
                continue
                
            chat_id = message.get("chat", {}).get("id")
            text = message.get("text", "").strip()
            
            if not chat_id or not text:
                continue
                
            if text.startswith("/start"):
                parts = text.split()
                if len(parts) > 1:
                    identifier = parts[1] # could be username or email
                    
                    # Look up user
                    from sqlalchemy import or_
                    user = db.query(User).filter(
                        or_(User.email == identifier, User.username == identifier)
                    ).first()
                    
                    if user:
                        # Update the user's chat_id
                        user.telegram_chat_id = str(chat_id)
                        db.commit()
                        logger.info(f"Successfully linked Telegram for user {user.username}")
                        send_telegram_message(str(chat_id), f"✅ *Success!* Welcome *{user.username}*.\n\nYour account is now linked. I will alert you here when your food is about to expire. I'm checking your inventory now...")
                        
                        # Trigger immediate check for this user's products
                        user_products = db.query(Product).filter(Product.owner_id == user.id).all()
                        if user_products:
                            sent = check_expiry(db, user_products)
                            if not sent:
                                send_telegram_message(str(chat_id), "✨ Everything looks fresh! None of your items are expiring in the next 2 days.")
                        else:
                            send_telegram_message(str(chat_id), "🫙 Your inventory is empty. Add products on the website to receive expiry alerts!")
                    else:
                        send_telegram_message(str(chat_id), "❌ *Error:* I couldn't find an account with that email or username. Please check your spelling and try again.")
                else:
                    send_telegram_message(str(chat_id), "👋 *Welcome to ExpiryTracker!*\n\nTo link your account, please send:\n`/start <your_email>`")
            
            elif text == "/check":
                # Manual trigger for the user
                user = db.query(User).filter(User.telegram_chat_id == str(chat_id)).first()
                if user:
                    send_telegram_message(str(chat_id), "🔍 *Checking your kitchen...*")
                    user_products = db.query(Product).filter(Product.owner_id == user.id).all()
                    if user_products:
                        sent = check_expiry(db, user_products)
                        if not sent:
                            send_telegram_message(str(chat_id), "✅ All your items are safe and fresh for now!")
                    else:
                        send_telegram_message(str(chat_id), "🫙 Your inventory is currently empty.")
                else:
                    send_telegram_message(str(chat_id), "⚠️ *Account Not Linked*\n\nPlease use `/start <your_email>` to link your Telegram account.")
                    
    except requests.exceptions.RequestException as e:
        logger.error(f"Error polling Telegram: {e}")
    except Exception as e:
        logger.error(f"Unexpected error in Telegram poller: {e}")
