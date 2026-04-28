import os
import requests
import logging
from dotenv import load_dotenv

logger = logging.getLogger(__name__)

load_dotenv()

BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
# We no longer rely on a global CHAT_ID, it will be passed dynamically.

def send_telegram_message(chat_id: str, message: str):
    """
    Sends a message to the specifically configured Telegram chat.
    """
    if not BOT_TOKEN or BOT_TOKEN == "your_bot_token_here":
        logger.warning("Telegram configuration missing. Please set TELEGRAM_BOT_TOKEN in .env")
        return False
        
    if not chat_id:
        logger.warning("No chat_id provided for Telegram message.")
        return False

    url = f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage"

    payload = {
        "chat_id": chat_id,
        "text": message,
        "parse_mode": "Markdown"
    }

    try:
        response = requests.post(url, data=payload, timeout=10)
        response.raise_for_status()
        logger.info("Successfully sent Telegram notification.")
        return True
    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to send Telegram notification: {e}")
        return False
