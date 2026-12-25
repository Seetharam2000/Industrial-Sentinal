
import logging

import pandas as pd
from sqlalchemy.orm import Session

from app.models.alert import Alert
from app.ml.data_extractor import extract_supply_chain_data
from app.ml.feature_engineering import (
    prepare_supplier_features,
    prepare_supplier_performance,
    prepare_shipment_features,
)
from app.ml.supplier_risk import calculate_supplier_risk
from app.ml.shipment_delay import analyze_shipment_delays


logger = logging.getLogger(__name__)


def generate_risk_alerts(db: Session):
    try:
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
        shipment_risks = analyze_shipment_delays(shipment_features)

        created_alerts = 0
        skipped_alerts = 0

        def create_if_new(
            alert_type,
            severity,
            title,
            message,
            shipment_id=None,
            supplier_id=None,
        ):
            nonlocal created_alerts, skipped_alerts

            query = db.query(Alert).filter(
                Alert.alert_type == alert_type,
                Alert.status.in_(["open", "acknowledged"]),
            )

            if shipment_id is not None:
                query = query.filter(
                    Alert.shipment_id == shipment_id
                )
            else:
                query = query.filter(
                    Alert.supplier_id == supplier_id
                )

            # Prevent duplicate unresolved alerts
            if query.first():
                skipped_alerts += 1
                return

            alert = Alert(
                shipment_id=shipment_id,
                supplier_id=supplier_id,
                alert_type=alert_type,
                severity=severity,
                title=title,
                message=message,
            )

            db.add(alert)
            created_alerts += 1

        # Supplier alerts
        for record in supplier_risks.to_dict(orient="records"):
            score = float(record["risk_score"])

            if score < 30:
                continue

            if score >= 80:
                severity = "critical"
            elif score >= 60:
                severity = "high"
            else:
                severity = "medium"

            history = (
                "Historical delivery data is available."
                if record["historical_data_available"]
                else "This is a provisional score because historical delivery data is unavailable."
            )

            create_if_new(
                alert_type="supplier_risk",
                severity=severity,
                title=f"Supplier risk detected: {record['name']}",
                message=(
                    f"Supplier {record['supplier_code']} has a "
                    f"risk score of {score:.2f}/100. "
                    f"Risk category: {record['risk_category']}. "
                    f"{history}"
                ),
                supplier_id=int(record["id"]),
            )

        # Shipment alerts
        for record in shipment_risks.to_dict(orient="records"):
            if record["delay_status"] != "Delayed":
                continue

            score = float(record["delay_risk_score"])

            severity = "critical" if score >= 60 else "high"

            create_if_new(
                alert_type="shipment_delay",
                severity=severity,
                title=(
                    f"Shipment delay detected: "
                    f"{record['shipment_number']}"
                ),
                message=(
                    f"Shipment {record['shipment_number']} "
                    f"is marked as delayed. "
                    f"Delay risk score: {score:.2f}/100."
                ),
                shipment_id=int(record["id"]),
            )

        db.commit()

        return {
            "success": True,
            "created_alerts": created_alerts,
            "skipped_duplicates": skipped_alerts,
        }

    except Exception:
        db.rollback()
        logger.exception("Automated risk alert generation failed")
        raise
