import pandas as pd


def analyze_shipment_delays(
    shipment_features: pd.DataFrame,
) -> pd.DataFrame:
    """
    Analyse shipment delivery delays and calculate
    shipment-level risk indicators.
    """

    if shipment_features.empty:
        return pd.DataFrame()

    shipments = shipment_features.copy()

    # Initialise delay indicators
    shipments["delay_status"] = "Unknown"
    shipments["delay_risk_score"] = 0

    # Completed shipments: compare actual and expected dates
    completed = shipments["actual_delivery_date"].notna()

    shipments.loc[completed, "delay_days"] = (
        shipments.loc[completed, "actual_delivery_date"]
        - shipments.loc[completed, "expected_delivery_date"]
    ).dt.days

    shipments.loc[completed, "delay_status"] = (
        shipments.loc[completed, "delay_days"]
        .apply(lambda days: "Delayed" if days > 0 else "On Time")
    )

    # Completed shipment risk score
    shipments.loc[completed, "delay_risk_score"] = (
        shipments.loc[completed, "delay_days"]
        .clip(lower=0, upper=30) * 3
    )

    # Shipments currently marked as delayed
    marked_delayed = shipments["status"] == "delayed"

    shipments.loc[
        marked_delayed & ~completed,
        "delay_status"
    ] = "Currently Delayed"

    shipments.loc[
        marked_delayed & ~completed,
        "delay_risk_score"
    ] = 60

    # Shipments still in transit
    in_transit = shipments["status"] == "in_transit"

    shipments.loc[
        in_transit & ~completed,
        "delay_status"
    ] = "In Transit"

    return shipments[
        [
            "id",
            "shipment_number",
            "supplier_id",
            "origin",
            "destination",
            "departure_date",
            "expected_delivery_date",
            "actual_delivery_date",
            "status",
            "planned_transit_days",
            "delay_days",
            "delay_status",
            "delay_risk_score",
        ]
    ]