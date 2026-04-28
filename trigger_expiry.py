import os
import sys

# Ensure app is in path
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from app.database import SessionLocal
from app.services.scheduler_service import daily_expiry_job
import logging

logging.basicConfig(level=logging.INFO)

print("Manually triggering daily expiry job...")
daily_expiry_job()
print("Job execution complete.")
