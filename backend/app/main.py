from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.config import settings
from .core.firebase import initialize_firebase
from .api import endpoints
from .tasks.scheduler import start_scheduler

initialize_firebase()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="Football Notifications API"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(endpoints.router, prefix="/api")

@app.on_event("startup")
def startup_event():
    start_scheduler()

@app.get("/")
def read_root():
    return {"status": "ok", "app": settings.PROJECT_NAME}
