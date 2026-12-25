
import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.services.risk_alert_service import generate_risk_alerts


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/v1/risk-intelligence",
    tags=["Automated Risk Alerts"],
)


@router.post("/generate-alerts")
def generate_alerts(db: Session = Depends(get_db)):
    try:
        return generate_risk_alerts(db)

    except Exception as error:
        logger.exception("Automated alert generation endpoint failed")

        raise HTTPException(
            status_code=500,
            detail="Failed to generate automated risk alerts.",
        ) from error
