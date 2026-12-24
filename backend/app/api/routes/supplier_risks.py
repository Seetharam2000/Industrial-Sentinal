
import logging
import pandas as pd

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.ml.data_extractor import extract_supply_chain_data
from app.ml.feature_engineering import (
    prepare_supplier_features,
    prepare_supplier_performance,
)
from app.ml.supplier_risk import calculate_supplier_risk


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/v1/risk-intelligence",
    tags=["Supplier Risk Intelligence"],
)


@router.get("/suppliers")
def get_supplier_risks(db: Session = Depends(get_db)):
    try:
        # Extract data from PostgreSQL
        data = extract_supply_chain_data(db)

        # Prepare supplier features and performance metrics
        supplier_features = prepare_supplier_features(data)
        supplier_performance = prepare_supplier_performance(data)

        # Calculate supplier risk scores
        risk_results = calculate_supplier_risk(
            supplier_features,
            supplier_performance,
        )

        # Convert DataFrame into JSON-safe records
        records = (
            risk_results.astype(object)
            .where(pd.notna(risk_results), None)
            .to_dict(orient="records")
        )

        return {
            "success": True,
            "total_suppliers": len(records),
            "data": records,
        }

    except Exception as error:
        logger.exception("Supplier risk calculation failed")

        raise HTTPException(
            status_code=500,
            detail="Failed to calculate supplier risks.",
        ) from error
