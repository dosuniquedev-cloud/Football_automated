from app.core.firebase import initialize_firebase, get_db
from app.tasks.scheduler import sync_real_matches
import logging

logging.basicConfig(level=logging.INFO)
print("Step 1: Initializing Firebase...")
initialize_firebase()
print("Step 2: Getting DB client...")
db = get_db()
print(f"DB Client: {db}")
print("Step 3: Running sync_real_matches test...")
sync_real_matches()
print("Step 4: Done!")
