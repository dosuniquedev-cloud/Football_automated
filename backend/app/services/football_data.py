import requests
import logging
from typing import List, Dict, Any
from datetime import datetime, timedelta, timezone
from ..core.config import settings

logger = logging.getLogger(__name__)

class FootballDataClient:
    """
    Client for API-Sports (API-Football) v3.
    """
    
    def __init__(self):
        self.base_url = settings.FOOTBALL_DATA_API_BASE_URL
        self.api_key = settings.FOOTBALL_DATA_API_KEY
        self.headers = {
            "x-apisports-key": self.api_key,
            "x-rapidapi-host": "v3.football.api-sports.io"
        }
        # Major Leagues IDs (API-Football v3)
        self.MAJOR_LEAGUE_IDS = [
            39,  # Premier League
            140, # La Liga
            135, # Serie A
            78,  # Bundesliga
            61,  # Ligue 1
            2,   # Champions League
            3,   # Europa League
            323  # Indian Super League
        ]
        self._cache = {} # Simple in-memory cache: {key: (timestamp, data)}

    def _get_from_cache(self, key: str, ttl_seconds: int = 300):
        if key in self._cache:
            ts, data = self._cache[key]
            # Use UTC-aware comparison to avoid 'offset-naive' errors
            if (datetime.now(timezone.utc) - ts).total_seconds() < ttl_seconds:
                return data
        return None

    def _set_cache(self, key: str, data: Any):
        self._cache[key] = (datetime.now(timezone.utc), data)

    def fetch_live_matches(self) -> List[Dict[str, Any]]:
        """
        Fetches live matches from API-Sports. 
        If API key is missing or request fails, falls back to simulation.
        """
        if not self.api_key:
            logger.info("FOOTBALL_DATA_API_KEY missing. Activating ELITE_SIMULATION_MODE.")
            return self._get_simulated_matches()

        try:
            # We use 'live=all' to get all current live matches.
            # We can also filter by leagues if needed, but the user requested 'major leagues'.
            # API-Sports allows multiple league IDs in some endpoints, but for 'live' it's usually all or specific.
            params = {
                "live": "all",
                "timezone": "Asia/Kolkata"
            }
            response = requests.get(f"{self.base_url}/fixtures", headers=self.headers, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            fixtures = data.get('response', [])
            
            # Filter for major leagues if required, or return all live.
            # Given the user's request, we'll filter the live matches to those in our major leagues list.
            major_fixtures = [f for f in fixtures if f.get('league', {}).get('id') in self.MAJOR_LEAGUE_IDS]
            
            # If no live major fixtures, maybe fetch today's fixtures for major leagues to show upcoming?
            # For now, we return what's live.
            return major_fixtures if major_fixtures else fixtures[:10] # Fallback to any 10 live if no major live
            
        except Exception as e:
            logger.error(f"Error fetching real matches from API-Sports: {e}")
            return self._get_simulated_matches()

    def _get_simulated_matches(self) -> List[Dict[str, Any]]:
        """Provides simulated match data mirroring the API-Sports response schema."""
        now = datetime.now(timezone.utc)
        return [
            {
                "fixture": {
                    "id": 1001,
                    "date": (now + timedelta(minutes=10)).isoformat(),
                    "status": {"short": "1H"},
                    "timestamp": int(now.timestamp())
                },
                "league": {"name": "Premier League", "id": 39},
                "teams": {
                    "home": {"name": "Arsenal"},
                    "away": {"name": "Liverpool"}
                },
                "goals": {"home": 1, "away": 1}
            },
            {
                "fixture": {
                    "id": 9999,
                    "date": (now + timedelta(hours=-1)).isoformat() + "Z",
                    "status": {"short": "NS"},
                    "timestamp": int(now.timestamp())
                },
                "league": {"name": "Indian Super League", "id": 323},
                "is_simulated": True,
                "teams": {
                    "home": {"name": "Mumbai City"},
                    "away": {"name": "Mohun Bagan"}
                },
                "goals": {"home": 0, "away": 0}
            }
        ]

    def fetch_matches_by_date(self, date_str: str) -> List[Dict[str, Any]]:
        """Fetches all matches for a specific date across major leagues."""
        if not self.api_key: return self._get_simulated_matches()
        
        seasons_to_try = [2025, 2024, 2023, 2022]
        all_fixtures = []

        for season in seasons_to_try:
            try:
                # Note: For historical fallbacks on 'Today', we map the month/day 
                # but use the historical season year.
                params = {"date": date_str, "season": season, "timezone": "Asia/Kolkata"}
                response = requests.get(f"{self.base_url}/fixtures", headers=self.headers, params=params, timeout=10)
                fixtures = response.json().get('response', [])
                if fixtures:
                    all_fixtures.extend([f for f in fixtures if f.get('league', {}).get('id') in self.MAJOR_LEAGUE_IDS])
                    break # Found data for a valid season
            except Exception as e:
                logger.error(f"Error fetching matches by date for season {season}: {e}")
        
        return all_fixtures

    def fetch_standings(self, league_id: int) -> List[Dict[str, Any]]:
        """Fetches current standings for a league with robust season detection."""
        cache_key = f"standings_{league_id}"
        cached = self._get_from_cache(cache_key, ttl_seconds=600) # 10 min cache
        if cached: return cached

        if not self.api_key: return []
        
        # AI FALLBACK: Try multiple recent seasons to accommodate Free Plan limitations 
        # (Free plans often only allow access up to 2024)
        seasons_to_try = [2025, 2024, 2023, 2022]
        
        for season in seasons_to_try:
            try:
                params = {"league": league_id, "season": season}
                response = requests.get(f"{self.base_url}/standings", headers=self.headers, params=params, timeout=10)
                json_data = response.json()
                data = json_data.get('response', [])
                if data:
                    standings = data[0].get('league', {}).get('standings', [[]])[0]
                    if standings: 
                        self._set_cache(cache_key, standings)
                        return standings
            except Exception as e:
                logger.error(f"Error fetching standings for season {season}: {e}")
        return []

    def fetch_top_scorers(self, league_id: int) -> List[Dict[str, Any]]:
        """Fetches top scorers for a league with robust season detection."""
        cache_key = f"scorers_{league_id}"
        cached = self._get_from_cache(cache_key, ttl_seconds=600)
        if cached: return cached

        if not self.api_key: return []
        
        seasons_to_try = [2025, 2024, 2023, 2022]
        
        for season in seasons_to_try:
            try:
                params = {"league": league_id, "season": season}
                response = requests.get(f"{self.base_url}/players/topscorers", headers=self.headers, params=params, timeout=10)
                data = response.json().get('response', [])
                if data: 
                    self._set_cache(cache_key, data)
                    return data
            except Exception as e:
                logger.error(f"Error fetching top scorers for season {season}: {e}")
        return []

    def fetch_lineups(self, fixture_id: int) -> List[Dict[str, Any]]:
        """Fetches lineups for a fixture."""
        cache_key = f"lineups_{fixture_id}"
        cached = self._get_from_cache(cache_key, ttl_seconds=300)
        if cached: return cached

        if not self.api_key: return []
        try:
            params = {"fixture": fixture_id}
            response = requests.get(f"{self.base_url}/fixtures/lineups", headers=self.headers, params=params, timeout=10)
            data = response.json().get('response', [])
            self._set_cache(cache_key, data)
            return data
        except Exception as e:
            logger.error(f"Error fetching lineups: {e}")
            return []

    def fetch_predictions(self, fixture_id: int) -> Dict[str, Any]:
        """Fetches predictions for a fixture."""
        cache_key = f"preds_{fixture_id}"
        cached = self._get_from_cache(cache_key, ttl_seconds=300)
        if cached: return cached

        if not self.api_key: return {}
        try:
            params = {"fixture": fixture_id}
            response = requests.get(f"{self.base_url}/predictions", headers=self.headers, params=params, timeout=10)
            data = response.json().get('response', [])
            result = data[0] if data else {}
            self._set_cache(cache_key, result)
            return result
        except Exception as e:
            logger.error(f"Error fetching predictions: {e}")
            return {}

    def fetch_statistics(self, fixture_id: int) -> List[Dict[str, Any]]:
        """Fetches match statistics (possession, shots, xG)."""
        cache_key = f"stats_{fixture_id}"
        cached = self._get_from_cache(cache_key, ttl_seconds=60) # 1 min cache for live stats
        if cached: return cached

        if not self.api_key: return []
        try:
            params = {"fixture": fixture_id}
            response = requests.get(f"{self.base_url}/fixtures/statistics", headers=self.headers, params=params, timeout=10)
            data = response.json().get('response', [])
            self._set_cache(cache_key, data)
            return data
        except Exception as e:
            logger.error(f"Error fetching statistics: {e}")
            return []

    def fetch_events(self, fixture_id: int) -> List[Dict[str, Any]]:
        """Fetches match events (goals, cards, substitutions)."""
        cache_key = f"events_{fixture_id}"
        cached = self._get_from_cache(cache_key, ttl_seconds=60)
        if cached: return cached

        if not self.api_key: return []
        try:
            params = {"fixture": fixture_id}
            response = requests.get(f"{self.base_url}/fixtures/events", headers=self.headers, params=params, timeout=10)
            data = response.json().get('response', [])
            self._set_cache(cache_key, data)
            return data
        except Exception as e:
            logger.error(f"Error fetching events: {e}")
            return []

    def fetch_news_feed(self) -> List[Dict[str, Any]]:
        """Provides a high-fidelity simulated news feed for the media section."""
        # In a real app, this would call a News API.
        return [
            {
                "id": "news_1",
                "title": "Mbappé's Real Madrid Journey: The First 100 Days",
                "category": "La Liga",
                "time": "2h ago",
                "image": "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=800",
                "summary": "Analysing how the French superstar has adapted to life at the Bernabéu and his impact on Ancelotti's tactics."
            },
            {
                "id": "news_2",
                "title": "Manchester City face defining week in title race",
                "category": "Premier League",
                "time": "4h ago",
                "image": "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&q=80&w=800",
                "summary": "Pep Guardiola's side prepare for two critical fixtures that could decide the fate of the Premier League trophy."
            },
            {
                "id": "news_3",
                "title": "Champions League: Why 3-5-2 is becoming the go-to formation",
                "category": "Tactics",
                "time": "5h ago",
                "image": "https://images.unsplash.com/photo-1543351611-58f69d7c1781?auto=format&fit=crop&q=80&w=800",
                "summary": "A deep dive into the tactical evolution of elite European coaching and the resurgence of the back three."
            }
        ]

    def format_match(self, match: Dict[str, Any]) -> Dict[str, Any]:
        """Maps API-Sports schema to our internal schema."""
        fixture = match.get('fixture', {})
        status_info = fixture.get('status', {})
        status_code = status_info.get('short')
        
        # API-Sports Status Mapping
        if status_code in ['TBD', 'NS']:
            internal_status = "UPCOMING"
        elif status_code in ['1H', 'HT', '2H', 'ET', 'BT', 'P', 'SUSP', 'INT', 'LIVE']:
            internal_status = "LIVE"
        elif status_code in ['FT', 'AET', 'PEN', 'PST', 'CANC', 'ABD', 'AWD', 'WO']:
            internal_status = "FINISHED"
        else:
            internal_status = "UPCOMING"
            
        return {
            "api_id": fixture.get('id'),
            "home_team": match.get('teams', {}).get('home', {}).get('name'),
            "away_team": match.get('teams', {}).get('away', {}).get('name'),
            "kickoff_time": fixture.get('date'),
            "status": internal_status,
            "home_score": match.get('goals', {}).get('home'),
            "away_score": match.get('goals', {}).get('away'),
            "competition": match.get('league', {}).get('name'),
            "league_id": match.get('league', {}).get('id'),
            "last_updated": datetime.fromtimestamp(fixture.get('timestamp', 0)).isoformat() if fixture.get('timestamp') else None
        }

football_client = FootballDataClient()
