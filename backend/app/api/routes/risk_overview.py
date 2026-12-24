
import logging
import pandas as pd

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.ml.data_extractor import extract_supply_chain_data
from app.ml.feature_engineering import (
    prepare_supplier_features,
    prepare_supplier_performance,
    prepare_shipment_features,
)
from app.ml.supplier_risk import calculate_supplier_risk
from app.ml.shipment_delay import analyze_shipment_delays


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/v1/risk-intelligence",
    tags=["Integrated Risk Intelligence"],
)


@router.get("/overview")
def get_risk_overview(db: Session = Depends(get_db)):
    try:
        # Extract database records
        data = extract_supply_chain_data(db)

        # Calculate supplier risks
        supplier_features = prepare_supplier_features(data)
        supplier_performance = prepare_supplier_performance(data)

        supplier_risks = calculate_supplier_risk(
            supplier_features,
            supplier_performance,
        )

        # Calculate shipment risks
        shipment_features = prepare_shipment_features(data)

        shipment_risks = analyze_shipment_delays(
            shipment_features
        )

        # Convert results to JSON-safe records
        supplier_records = (
            supplier_risks.astype(object)
            .where(pd.notna(supplier_risks), None)
            .to_dict(orient="records")
        )

        shipment_records = (
            shipment_risks.astype(object)
            .where(pd.notna(shipment_risks), None)
            .to_dict(orient="records")
        )

        # Match each shipment with its supplier risk
        supplier_lookup = {
            supplier["id"]: supplier
            for supplier in supplier_records
        }

        integrated_shipments = []

        for shipment in shipment_records:
            supplier_risk = supplier_lookup.get(
                shipment.get("supplier_id")
            )

            integrated_shipments.append({
                **shipment,
                "supplier_risk": supplier_risk,
            })

        # Summary indicators
        high_risk_suppliers = sum(
            1 for supplier in supplier_records
            if supplier.get("risk_category") == "High"
        )

        medium_risk_suppliers = sum(
            1 for supplier in supplier_records
            if supplier.get("risk_category") == "Medium"
        )

        delayed_shipments = sum(
            1 for shipment in shipment_records
            if shipment.get("delay_status") == "Delayed"
        )

        return {
            "success": True,
            "summary": {
                "total_suppliers": len(supplier_records),
                "high_risk_suppliers": high_risk_suppliers,
                "medium_risk_suppliers": medium_risk_suppliers,
                "total_shipments": len(shipment_records),
                "delayed_shipments": delayed_shipments,
            },
            "suppliers": supplier_records,
            "shipments": integrated_shipments,
        }

    except Exception as error:
        logger.exception("Integrated risk analysis failed")

        raise HTTPException(
            status_code=500,
            detail="Failed to generate integrated risk overview.",
        ) from error
