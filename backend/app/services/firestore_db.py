from ..core.firebase import get_db
from datetime import datetime, timezone

def get_matches_by_status(status: str, limit: int = 10):
    db = get_db()
    if not db:
        return []

    try:
        query = db.collection('matches').where('status', '==', status)
        
        # We fetch all matching, then sort in python to avoid needing complex composite indexes right away,
        # but in production you would use query.order_by('kickoff_time')
        matches_ref = query.stream()
        
        results = []
        for doc in matches_ref:
            data = doc.to_dict()
            data['id'] = doc.id # attach document ID
            results.append(data)
            
        # Parse ISO format string back to datetime for robust sorting
        if status == 'UPCOMING':
            results.sort(key=lambda x: x.get('kickoff_time', ''))
        elif status == 'FINISHED':
            results.sort(key=lambda x: x.get('kickoff_time', ''), reverse=True)
            
        return results[:limit]
    except Exception as e:
        print(f"Firestore Read Error: {e}")
        return []

def get_match_by_id(match_id: str):
    db = get_db()
    if not db: return None
    doc = db.collection('matches').document(match_id).get()
    if doc.exists:
        data = doc.to_dict()
        data['id'] = doc.id
        return data
    return None

def toggle_watchlist_fixture(fixture_id: int, league_name: str = None, teams: str = None):
    """Toggles a fixture in the global alerts watchlist."""
    db = get_db()
    if not db: return False
    
    watchlist_ref = db.collection('watchlist').document(str(fixture_id))
    doc = watchlist_ref.get()
    
    if doc.exists:
        watchlist_ref.delete()
        return False # Removed
    else:
        watchlist_ref.set({
            "fixture_id": fixture_id,
            "league_name": league_name,
            "teams": teams,
            "added_at": datetime.now(timezone.utc)
        })
        return True # Added

def get_watchlist_fixtures():
    """Returns a list of all fixture IDs currently being watched."""
    db = get_db()
    if not db: return []
    docs = db.collection('watchlist').stream()
    return [int(doc.id) for doc in docs]
