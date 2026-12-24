
import logging
import pandas as pd

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.ml.data_extractor import extract_supply_chain_data
from app.ml.feature_engineering import prepare_shipment_features
from app.ml.shipment_delay import analyze_shipment_delays


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/v1/risk-intelligence",
    tags=["Shipment Risk Intelligence"],
)


@router.get("/shipments")
def get_shipment_risks(db: Session = Depends(get_db)):
    try:
        # Extract supply chain data
        data = extract_supply_chain_data(db)

        # Prepare shipment features
        shipment_features = prepare_shipment_features(data)

        # Analyze shipment delay risks
        risk_results = analyze_shipment_delays(
            shipment_features
        )

        # Convert DataFrame into JSON-safe records
        records = (
            risk_results.astype(object)
            .where(pd.notna(risk_results), None)
            .to_dict(orient="records")
        )

        return {
            "success": True,
            "total_shipments": len(records),
            "data": records,
        }

    except Exception as error:
        logger.exception("Shipment risk analysis failed")

        raise HTTPException(
            status_code=500,
            detail="Failed to calculate shipment risks.",
        ) from error
