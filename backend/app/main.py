from app.database.connection import Base, engine
from app.database import models
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.vehicle_routes import router as vehicle_router

app = FastAPI(
    title="FleetPilot API",
    description="Smart Fleet Management Backend",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(vehicle_router)


@app.get("/")
def home():
    return {"message": "FleetPilot Backend is running!"}


@app.get("/health")
def health():
    return {"status": "healthy"}

@app.on_event("startup")
def initialize_database():
    Base.metadata.create_all(bind=engine)