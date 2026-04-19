from pydantic import BaseModel
from datetime import datetime
from typing import Optional
import enum

class MatchStatus(str, enum.Enum):
    UPCOMING = "UPCOMING"
    LIVE = "LIVE"
    FINISHED = "FINISHED"

class MatchBase(BaseModel):
    api_id: int
    home_team: str
    away_team: str
    kickoff_time: datetime
    status: MatchStatus
    home_score: Optional[int] = None
    away_score: Optional[int] = None
    competition: str

class MatchResponse(MatchBase):
    id: str
    class Config:
        from_attributes = True

class ShareRequest(BaseModel):
    match_id: str
    platform: str # 'whatsapp' or 'facebook'
    custom_message: Optional[str] = None

class WatchlistToggleRequest(BaseModel):
    fixture_id: int
    league_name: Optional[str] = None
    teams: Optional[str] = None
