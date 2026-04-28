from apscheduler.schedulers.background import BackgroundScheduler
from app.services.reminder_service import check_for_expiring_products
from app.services.expiry_checker import check_expiry
from app.services.telegram_poller import poll_telegram_updates
from app.models.product_model import Product
from app.database import SessionLocal
import logging

logger = logging.getLogger(__name__)

# Global scheduler instance
scheduler = BackgroundScheduler()

def daily_expiry_job():
    """
    Job that runs daily to check for expiring products across all users.
    """
    logger.info("Running scheduled expiry check...")
    db = SessionLocal()
    try:
        # Existing internal reminder logic
        reminders = check_for_expiring_products(db)
        
        # New Telegram notification logic
        all_products = db.query(Product).all()
        check_expiry(db, all_products)
        
        logger.info(f"Scheduled check complete. Found {len(reminders)} expiring items and processed Telegram alerts.")
    except Exception as e:
        logger.error(f"Error in scheduled expiry job: {e}")
    finally:
        db.close()


def telegram_polling_job():
    """
    Job that runs frequently to fetch updates from the Telegram Bot API
    and automatically link users' chat IDs.
    """
    db = SessionLocal()
    try:
        poll_telegram_updates(db)
    except Exception as e:
        logger.error(f"Error in scheduled Telegram polling job: {e}")
    finally:
        db.close()


def start_scheduler():
    """
    Starts the background scheduler.
    """
    if not scheduler.running:
        # Schedule the job to run once a day
        # For testing purposes, we can set it to run more frequently if needed
        scheduler.add_job(daily_expiry_job, 'interval', days=1, id='daily_expiry_check')
        
        # Schedule the Telegram long-polling job to run frequently (e.g. every 30 seconds)
        scheduler.add_job(telegram_polling_job, 'interval', seconds=30, id='telegram_polling_check')
        
        scheduler.start()
        logger.info("Background Expiry Scheduler started.")

def stop_scheduler():
    """
    Stops the background scheduler.
    """
    if scheduler.running:
        scheduler.shutdown()
        logger.info("Background Expiry Scheduler stopped.")
