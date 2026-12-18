
from fastapi import FastAPI

app = FastAPI(
    title="SupplyChain Sentinel API",
    description="AI-powered Supply Chain Risk Intelligence Platform",
    version="1.0.0"
)


@app.get("/")
def root():
    return {
        "message": "Welcome to SupplyChain Sentinel",
        "status": "operational",
        "platform": "Supply Chain Risk Intelligence"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "SupplyChain Sentinel Backend"
    }
