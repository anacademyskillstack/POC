from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .api import consent
import os

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Dialysis Center Consent Management API",
    description="API for managing patient consent forms with digital signatures",
    version="1.0.0"
)

# CORS middleware for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(consent.router)

@app.get("/")
def root():
    return {
        "message": "Nashik Dialysis Center - Consent Management API",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}