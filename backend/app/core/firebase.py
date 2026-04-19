import firebase_admin
from firebase_admin import credentials, firestore
import os
import logging

logger = logging.getLogger(__name__)

# Search for key in root or app directory
POSSIBLE_PATHS = [
    os.path.join(os.getcwd(), "firebaseKey.json"),
    os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "firebaseKey.json"),
]

def initialize_firebase():
    try:
        if not firebase_admin._apps:
            key_path = next((p for p in POSSIBLE_PATHS if os.path.exists(p)), None)
            
            if key_path:
                logger.info(f"Initializing Firebase with Service Account: {key_path}")
                cred = credentials.Certificate(key_path)
                firebase_admin.initialize_app(cred)
            else:
                logger.warning("firebaseKey.json NOT FOUND. Falling back to Application Default Credentials.")
                # This works if GOOGLE_APPLICATION_CREDENTIALS env var is set or running on GCP
                firebase_admin.initialize_app()
                
            logger.info("Firebase Admin initialized successfully.")
    except Exception as e:
        logger.error(f"CRITICAL: Failed to initialize Firebase Admin: {e}")
        logger.error("FIRESTORE_TROUBLESHOOT: Ensure 'firebaseKey.json' is in the project root OR 'GOOGLE_APPLICATION_CREDENTIALS' is set.")

def get_db():
    try:
        if not firebase_admin._apps:
            initialize_firebase()
        return firestore.client()
    except Exception as e:
        logger.error(f"Could not get Firestore client: {e}")
        # Hint for 403 Errors
        if "403" in str(e) or "Forbidden" in str(e):
            logger.error("403_FORBIDDEN: Check if Cloud Firestore API is enabled in GCP Console and Rules are in 'Test Mode'.")
        return None
