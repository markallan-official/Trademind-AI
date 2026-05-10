import firebase_admin
from firebase_admin import credentials, firestore
import os
from dotenv import load_dotenv

load_dotenv()

class FirebaseService:
    def __init__(self):
        # Path to your service account JSON file
        cred_path = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH")
        if cred_path and os.path.exists(cred_path):
            cred = credentials.Certificate(cred_path)
            firebase_admin.initialize_app(cred)
        else:
            # Fallback for local testing if already initialized
            try:
                firebase_admin.get_app()
            except ValueError:
                print("Warning: Firebase not initialized. Service account required.")

        self.db = firestore.client()

    def sync_trades(self, user_id, trades):
        batch = self.db.batch()
        count = 0
        
        for trade in trades:
            # Use ticket as doc ID to prevent duplicates
            doc_ref = self.db.collection("mt5_trades").document(f"sync_{trade['ticket']}")
            
            # Check if exists (optional, but batch.set with merge is safer)
            batch.set(doc_ref, {
                **trade,
                "userId": user_id,
                "syncedAt": firestore.SERVER_TIMESTAMP,
                "platform": "MT5_BRIDGE"
            }, merge=True)
            
            count += 1
            if count >= 400: # Firestore batch limit is 500
                batch.commit()
                batch = self.db.batch()
                count = 0
        
        batch.commit()
        return len(trades)

    def log_sync_event(self, user_id, status, trade_count):
        self.db.collection("sync_history").add({
            "userId": user_id,
            "timestamp": firestore.SERVER_TIMESTAMP,
            "status": status,
            "tradesFound": trade_count,
            "bridgeVersion": "1.0.0"
        })
