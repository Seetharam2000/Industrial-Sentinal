
import pandas as pd


def analyze_shipment_delays(shipment_features: pd.DataFrame) -> pd.DataFrame:

    shipments = shipment_features.copy()

    # Handle empty datasets
    if shipments.empty:
        return shipments

    # Ensure date columns are datetime
    date_columns = [
        "departure_date",
        "expected_delivery_date",
        "actual_delivery_date",
    ]

    for column in date_columns:
        shipments[column] = pd.to_datetime(
            shipments[column],
            errors="coerce"
        )

    # Calculate transit duration
    shipments["planned_transit_days"] = (
        shipments["expected_delivery_date"]
        - shipments["departure_date"]
    ).dt.days

    shipments["actual_transit_days"] = (
        shipments["actual_delivery_date"]
        - shipments["departure_date"]
    ).dt.days

    # Calculate delay
    shipments["delay_days"] = (
        shipments["actual_delivery_date"]
        - shipments["expected_delivery_date"]
    ).dt.days

    shipments["delay_status"] = "Unknown"
    shipments["delay_risk_score"] = 0

    completed = shipments["actual_delivery_date"].notna()

    # Completed shipments
    shipments.loc[completed, "delay_status"] = (
        shipments.loc[completed, "delay_days"]
        .gt(0)
        .map({True: "Delayed", False: "On Time"})
    )

    shipments.loc[completed, "delay_risk_score"] = (
        shipments.loc[completed, "delay_days"]
        .clip(lower=0, upper=30)
        .fillna(0)
        * 3
    )

    # Currently delayed shipments
    currently_delayed = (
        shipments["status"].eq("delayed")
        & shipments["actual_delivery_date"].isna()
    )

    shipments.loc[currently_delayed, "delay_status"] = "Delayed"
    shipments.loc[currently_delayed, "delay_risk_score"] = 60

    # In-transit shipments
    in_transit = shipments["status"].eq("in_transit")

    shipments.loc[in_transit, "delay_status"] = "In Transit"

    return shipments
