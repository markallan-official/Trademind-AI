from fastapi import FastAPI, BackgroundTasks, HTTPException
from pydantic import BaseModel
import uvicorn
from mt5_service import MT5Service
from firebase_service import FirebaseService
from apscheduler.schedulers.background import BackgroundTasks as SyncScheduler
from apscheduler.schedulers.background import BackgroundScheduler
import os
import logging

app = FastAPI(title="TradeMind MT5 Bridge")
mt5_service = MT5Service()
firebase_service = FirebaseService()
scheduler = BackgroundScheduler()

class SyncConfig(BaseModel):
    user_id: str
    interval_minutes: int = 5

@app.on_event("startup")
def startup_event():
    logging.info("Bridge starting...")
    mt5_service.connect()

@app.on_event("shutdown")
def shutdown_event():
    mt5_service.shutdown()

def perform_sync(user_id: str):
    logging.info(f"Triggering sync for user: {user_id}")
    try:
        trades = mt5_service.fetch_trades(days=7)
        if trades:
            firebase_service.sync_trades(user_id, trades)
            firebase_service.log_sync_event(user_id, "SUCCESS", len(trades))
    except Exception as e:
        logging.error(f"Sync failed: {str(e)}")
        firebase_service.log_sync_event(user_id, f"ERROR: {str(e)}", 0)

@app.post("/sync/start")
async def start_sync_polling(config: SyncConfig):
    # Cancel existing jobs for this user if any
    job_id = f"sync_{config.user_id}"
    if scheduler.get_job(job_id):
        scheduler.remove_job(job_id)
        
    scheduler.add_job(
        perform_sync, 
        'interval', 
        minutes=config.interval_minutes, 
        args=[config.user_id],
        id=job_id
    )
    
    if not scheduler.running:
        scheduler.start()
        
    return {"status": "Syncing started", "interval": config.interval_minutes}

@app.get("/status")
def get_status():
    return {
        "mt5_connected": mt5_service.connected,
        "account": mt5_service.get_account_info() if mt5_service.connected else None,
        "active_jobs": [job.id for job in scheduler.get_jobs()]
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
