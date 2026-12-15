import asyncio
from apscheduler.schedulers.background import BackgroundScheduler
from database import SessionLocal


scheduler = BackgroundScheduler()

def start_scheduler():
    # No jobs configured currently
    scheduler.start()
    print("[Scheduler] Background scheduler started.")

def shutdown_scheduler():
    if scheduler.running:
        scheduler.shutdown()
        print("[Scheduler] Background scheduler stopped.")
