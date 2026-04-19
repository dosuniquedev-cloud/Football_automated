from fastapi import APIRouter, HTTPException
from ..services.firestore_db import get_matches_by_status, get_match_by_id, toggle_watchlist_fixture, get_watchlist_fixtures
from ..services.whatsapp import send_whatsapp_message
from ..services.football_data import football_client
from ..tasks.scheduler import sync_real_matches
from ..models.schemas import ShareRequest, WatchlistToggleRequest
from datetime import datetime
import os
import requests

router = APIRouter()

# Note: We can bypass Pydantic model response_model validation if Firebase returns slight variations,
# but returning Dicts explicitly allows flexibility without strict parsing crashes.
@router.get("/matches/upcoming")
def read_upcoming_matches():
    return get_matches_by_status("UPCOMING")

@router.get("/matches/live")
def read_live_matches():
    return get_matches_by_status("LIVE")

@router.get("/matches/finished")
def read_finished_matches():
    return get_matches_by_status("FINISHED")

@router.post("/share")
def share_match(request: ShareRequest):
    match = get_match_by_id(request.match_id)
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")
    
    message = request.custom_message
    if not message:
        # Check if kickoff_time is ISO string or datetime object (from Firestore)
        ko = match.get('kickoff_time')
        if isinstance(ko, str):
            ko = datetime.fromisoformat(ko.replace('Z', '+00:00'))
        
        time_str = ko.strftime("%H:%M") if hasattr(ko, 'strftime') else ko
        message = f"🔥 Match Alert 🔥\n{match.get('home_team')} vs {match.get('away_team')}\n⏰ {time_str}"
        
        if match.get('status') == "LIVE":
            message = f"⚽ LIVE SCORE ⚽\n{match.get('home_team')} {match.get('home_score')} - {match.get('away_score')} {match.get('away_team')}"

    if request.platform == 'whatsapp':
        success = send_whatsapp_message(message)
        if success:
            return {"status": "success", "message": "Shared to WhatsApp"}
        raise HTTPException(status_code=500, detail="Failed to send to WhatsApp bot")
    
    elif request.platform == 'facebook':
        # Mock facebook for now
        return {"status": "success", "message": "Shared to Facebook"}
    
    raise HTTPException(status_code=400, detail="Unknown platform")

@router.get("/status")
def system_status():
    """Diagnostic readout for the premium dashboard."""
    return {
        "status": "OPERATIONAL",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "services": {
            "firebase": "CONNECTED" if os.path.exists("firebaseKey.json") else "ADC_MODE",
            "sync_task": "INITIALIZED"
        }
    }

@router.get("/debug/state")
def get_debug_state():
    """Internal telemetry for development of the intelligence hub."""
    from ..tasks.scheduler import _scheduler
    return {
        "scheduler_running": _scheduler.running if _scheduler else False,
        "active_jobs": [j.id for j in _scheduler.get_jobs()] if _scheduler else [],
        "cache_keys": list(football_client._cache.keys()),
        "firestore_status": "READY" if os.path.exists("firebaseKey.json") else "UNSET"
    }

@router.post("/sync")
def trigger_sync():
    """Manual override to force-sync real-time data nodes."""
    try:
        sync_real_matches()
        return {"status": "success", "message": "Global data nodes synchronized."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- Premium "Elite" Features ---

@router.get("/standings/{league_id}")
def read_standings(league_id: int):
    return football_client.fetch_standings(league_id)

@router.get("/topscorers/{league_id}")
def read_top_scorers(league_id: int):
    return football_client.fetch_top_scorers(league_id)

@router.get("/match/{fixture_id}/details")
def read_match_details(fixture_id: int):
    return {
        "lineups": football_client.fetch_lineups(fixture_id),
        "predictions": football_client.fetch_predictions(fixture_id),
        "statistics": football_client.fetch_statistics(fixture_id),
        "events": football_client.fetch_events(fixture_id)
    }

@router.get("/news")
def read_news():
    return football_client.fetch_news_feed()

@router.get("/watchlist")
def read_watchlist():
    return get_watchlist_fixtures()

@router.post("/watchlist/toggle")
def toggle_watchlist(request: WatchlistToggleRequest):
    is_added = toggle_watchlist_fixture(
        request.fixture_id, 
        request.league_name, 
        request.teams
    )
    return {"status": "success", "action": "added" if is_added else "removed"}
