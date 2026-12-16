from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from database import engine, SessionLocal
from models.base import Base
from seed import seed_db
from scheduler import start_scheduler, shutdown_scheduler

from routers.chat import router as chat_router
from routers.contact import router as contact_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 1. Initialize Database Tables
    Base.metadata.create_all(bind=engine)
    
    # 2. Seed database with frontend mock data if empty
    db = SessionLocal()
    try:
        seed_db(db)
    finally:
        db.close()
        
    # 3. Start background news updater scheduler
    start_scheduler()
    
    yield
    
    # 4. Shutdown scheduler on stop
    shutdown_scheduler()

app = FastAPI(
    title="Portfolio Backend",
    description="Backend API serving Adhirath's AI portfolio site, providing chat and contact forms.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept", "X-Admin-Secret"],
    expose_headers=["X-Chat-Model"],
)

# Attach Routers

app.include_router(chat_router)
app.include_router(contact_router)

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Portfolio API backend is running."}
