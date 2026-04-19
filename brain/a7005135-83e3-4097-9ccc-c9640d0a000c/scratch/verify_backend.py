import requests
import json
from datetime import datetime

date_today = "2026-04-18"
api_url = "http://localhost:8000/api"

print(f"--- Checking MatchHub Backend Integrity for {date_today} ---")

endpoints = [
    "/matches/upcoming",
    "/matches/live",
    "/matches/finished",
    "/news"
]

for ep in endpoints:
    try:
        r = requests.get(api_url + ep)
        data = r.json()
        print(f"\n[ENDPOINT] {ep}")
        print(f"Status: {r.status_code}")
        print(f"Count: {len(data)}")
        if data:
            # Show the first item for verification
            print(f"First Item: {json.dumps(data[0], indent=2)}")
    except Exception as e:
        print(f"Error checking {ep}: {e}")

# Check standings for PL (39)
standings_ep = "/standings/39"
try:
    r = requests.get(api_url + standings_ep)
    if r.status_code == 200:
        print(f"\n[STANDINGS] Premier League (39)")
        print(f"Entries: {len(r.json())}")
except:
    pass
