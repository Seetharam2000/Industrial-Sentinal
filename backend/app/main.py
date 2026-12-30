
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.api.deps import get_current_user
from app.api.routes import (
    shipments,
    shipment_items,
    shipment_events,
    suppliers,
    products,
    predictions,
    supplier_risks,
    shipment_risks,
    risk_overview,
    alerts,
    risk_alerts,
    auth,
)

from app.core.database import engine


app = FastAPI(
    title="FORGEIQ API",
    description="AI-powered Supply Chain Risk Intelligence Platform",
    version="1.0.0",
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://industrial-sentinal1.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Authentication Router (Public)
app.include_router(auth.router)


# Protected API Routers
protected_dependencies = [Depends(get_current_user)]

app.include_router(suppliers.router, dependencies=protected_dependencies)
app.include_router(products.router, dependencies=protected_dependencies)
app.include_router(shipments.router, dependencies=protected_dependencies)
app.include_router(shipment_items.router, dependencies=protected_dependencies)
app.include_router(shipment_events.router, dependencies=protected_dependencies)
app.include_router(predictions.router, dependencies=protected_dependencies)
app.include_router(supplier_risks.router, dependencies=protected_dependencies)
app.include_router(shipment_risks.router, dependencies=protected_dependencies)
app.include_router(risk_overview.router, dependencies=protected_dependencies)
app.include_router(alerts.router, dependencies=protected_dependencies)
app.include_router(risk_alerts.router, dependencies=protected_dependencies)


# Root Endpoint (Public)
@app.get("/")
def root():
    return {
        "message": "Welcome to FORGEIQ",
        "status": "operational",
    }


# Backend Health Check (Public)
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "FORGEIQ Backend",
    }


# Database Health Check (Public)
@app.get("/db-health")
def database_health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "database": "connected",
            "status": "healthy",
        }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed",
        )
