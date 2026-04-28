from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

# Load environment variables early
load_dotenv()

from app.database import engine, Base
from app.routes import auth_routes, product_routes, scan_routes, reminder_routes, recipe_routes
from app.services.scheduler_service import start_scheduler, stop_scheduler

# Create all database tables on startup
print("Initializing database...")
try:
    Base.metadata.create_all(bind=engine)
    print("Database initialized successfully.")
except Exception as e:
    print(f"Database Initialization Error: {e}")

app = FastAPI(
    title="AI Expiry Tracker",
    description="Track product expiry dates, reduce food waste, and promote sustainability.",
    version="1.0.0",
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development; refine for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Start/Stop Scheduler on App Lifecycle
@app.on_event("startup")
def startup_event():
    print("Application starting up...")
    try:
        start_scheduler()
        print("Scheduler started.")
    except Exception as e:
        print(f"Scheduler Startup Error: {e}")
    

@app.on_event("shutdown")
def shutdown_event():
    stop_scheduler()

# Include routers
app.include_router(auth_routes.router)
app.include_router(product_routes.router)
app.include_router(scan_routes.router)
app.include_router(reminder_routes.router)
app.include_router(recipe_routes.router)


@app.get("/", tags=["Root"])
def root():
    return {"message": "Welcome to the AI Expiry Tracker API!"}
