"""
Fixify FastAPI Server — main entry point.
Runs on port 8000. API docs at /docs.
"""
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from db.database import create_tables
from db.seed_providers import seed as seed_providers
from routers import request, booking, providers, feedback, dispute

load_dotenv()

app = FastAPI(
    title="Fixify API",
    description="AI Service Orchestrator for Pakistan's Informal Economy",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(request.router)
app.include_router(booking.router)
app.include_router(providers.router)
app.include_router(feedback.router)
app.include_router(dispute.router)


@app.on_event("startup")
async def startup_event():
    create_tables()
    seed_providers()
    print("Fixify Server started on port 8000")


@app.get("/health")
def health():
    return {"status": "ok", "service": "Fixify API v1.0"}
