
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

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
)

from app.core.database import engine


app = FastAPI(
    title="SupplyChain Sentinel API",
    description="AI-powered Supply Chain Risk Intelligence Platform",
    version="1.0.0",
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(suppliers.router)
app.include_router(products.router)
app.include_router(shipments.router)
app.include_router(shipment_items.router)
app.include_router(shipment_events.router)
app.include_router(predictions.router)
app.include_router(supplier_risks.router)
app.include_router(shipment_risks.router)
app.include_router(risk_overview.router)
app.include_router(alerts.router)
app.include_router(risk_alerts.router)


# Root Endpoint
@app.get("/")
def root():
    return {
        "message": "Welcome to SupplyChain Sentinel",
        "status": "operational",
    }


# Backend Health Check
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "SupplyChain Sentinel Backend",
    }


# Database Health Check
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
