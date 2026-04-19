from apscheduler.schedulers.background import BackgroundScheduler
from ..core.firebase import get_db
from ..services.football_data import football_client
from ..services.firestore_db import get_watchlist_fixtures
from ..services.whatsapp import send_whatsapp_message
from datetime import datetime, timezone, timedelta
import logging
import uuid

logger = logging.getLogger(__name__)

def sync_real_matches():
    db = get_db()
    if not db:
        logger.warning("Firestore DB not available for scheduling.")
        return

    try:
        matches_ref = db.collection('matches')
        watchlist = get_watchlist_fixtures() # Get current watched fixture IDs
        
        # --- DATA GATHERING ---
        # 1. Fetch live matches
        live_raw = football_client.fetch_live_matches()
        
        # 2. Fetch matches for Today and Tomorrow to keep the schedule fresh
        now_utc = datetime.now(timezone.utc)
        today_str = now_utc.strftime('%Y-%m-%d')
        tomorrow_str = (now_utc + timedelta(days=1)).strftime('%Y-%m-%d')
        
        today_raw = football_client.fetch_matches_by_date(today_str)
        tomorrow_raw = football_client.fetch_matches_by_date(tomorrow_str)
        
        # Merge and de-duplicate by api_id
        all_raw = {m['fixture']['id']: m for m in (live_raw + today_raw + tomorrow_raw)}.values()

        # --- PROCESSING ---
        batch = db.batch()
        updates_count = 0
        
        for raw in all_raw:
            m = football_client.format_match(raw)
            api_id = m['api_id']
            
            # Find existing match by api_id
            existing = list(matches_ref.where('api_id', '==', api_id).limit(1).stream())
            
            if existing:
                doc_snapshot = existing[0]
                doc_ref = doc_snapshot.reference
                current_data = doc_snapshot.to_dict()
                
                # --- GOAL ALERT LOGIC ---
                home_changed = m['home_score'] is not None and m['home_score'] > (current_data.get('home_score') or 0)
                away_changed = m['away_score'] is not None and m['away_score'] > (current_data.get('away_score') or 0)
                
                if (home_changed or away_changed) and api_id in watchlist:
                    scorer_team = m['home_team'] if home_changed else m['away_team']
                    alert_msg = f"⚽ GOAL! {m['home_team']} {m['home_score']} - {m['away_score']} {m['away_team']}\n🏆 {m['competition']}"
                    send_whatsapp_message(alert_msg)

                # Update if significant data changed
                if (current_data.get('status') != m['status'] or 
                    current_data.get('home_score') != m['home_score'] or 
                    current_data.get('away_score') != m['away_score']):
                    
                    batch.update(doc_ref, m)
                    updates_count += 1
            else:
                # New match found
                new_ref = matches_ref.document(str(uuid.uuid4()))
                batch.set(new_ref, m)
                updates_count += 1

            if updates_count >= 100:
                batch.commit()
                batch = db.batch()
                updates_count = 0

        # Cleanup: Auto-finish matches that are stuck in UPCOMING or LIVE
        stale_matches = matches_ref.where('status', 'in', ['UPCOMING', 'LIVE']).stream()
        now_aware = datetime.now(timezone.utc)
        
        for doc in stale_matches:
            data = doc.to_dict()
            try:
                kt = data['kickoff_time']
                if kt.endswith('Z'): kt = kt.replace('Z', '+00:00')
                kickoff = datetime.fromisoformat(kt)
                if kickoff.tzinfo is None: kickoff = kickoff.replace(tzinfo=timezone.utc)
                
                # Logic Gate: How long has it been since kickoff?
                elapsed_seconds = (now_aware - kickoff).total_seconds()

                if elapsed_seconds > 0:
                    # If more than 4 hours (14400s) have passed, the match is finished
                    if elapsed_seconds > 14400:
                        batch.update(doc.reference, {'status': 'FINISHED'})
                        updates_count += 1
                    # If it was marked UPCOMING but it's currently match time, mark as LIVE
                    elif data.get('status') == 'UPCOMING':
                        batch.update(doc.reference, {'status': 'LIVE'})
                        updates_count += 1
            except Exception as e:
                logger.warning(f"Could not parse kickoff_time for {data.get('api_id')}: {e}")

        if updates_count > 0:
            batch.commit()
        
        logger.info(f"Sync complete. Processed {len(all_raw)} fixtures.")

    except Exception as e:
        logger.error(f"Critical error in match synchronization: {e}")

_scheduler = None

def start_scheduler():
    global _scheduler
    if _scheduler and _scheduler.running:
        logger.info("Scheduler is already running. Skipping initialization.")
        return

    _scheduler = BackgroundScheduler()
    # To keep it "Premium" and real-time without hitting too many quotas, we'll sync every 2 minutes.
    _scheduler.add_job(sync_real_matches, 'interval', minutes=2, next_run_time=datetime.now(timezone.utc))
    _scheduler.start()
    logger.info("Real-Time Match Alert Scheduler initialized.")
