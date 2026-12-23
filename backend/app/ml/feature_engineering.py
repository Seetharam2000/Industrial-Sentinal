import pandas as pd


def prepare_supplier_features(data: dict) -> pd.DataFrame:
    """Prepare supplier-level features."""

    suppliers = pd.DataFrame(data["suppliers"])

    if suppliers.empty:
        return pd.DataFrame()

    suppliers["lead_time_days"] = pd.to_numeric(
        suppliers["lead_time_days"],
        errors="coerce",
    )

    suppliers["is_active"] = suppliers["is_active"].astype(int)

    return suppliers[
        [
            "id",
            "supplier_code",
            "name",
            "country",
            "city",
            "lead_time_days",
            "is_active",
        ]
    ]


def prepare_shipment_features(data: dict) -> pd.DataFrame:
    """Prepare shipment-level features."""

    shipments = pd.DataFrame(data["shipments"])

    if shipments.empty:
        return pd.DataFrame()

    date_columns = [
        "departure_date",
        "expected_delivery_date",
        "actual_delivery_date",
    ]

    for column in date_columns:
        shipments[column] = pd.to_datetime(
            shipments[column],
            errors="coerce",
        )

    # Planned transit duration
    shipments["planned_transit_days"] = (
        shipments["expected_delivery_date"]
        - shipments["departure_date"]
    ).dt.days

    # Actual delivery duration
    shipments["actual_transit_days"] = (
        shipments["actual_delivery_date"]
        - shipments["departure_date"]
    ).dt.days

    # Actual delay compared with expected delivery
    shipments["delay_days"] = (
        shipments["actual_delivery_date"]
        - shipments["expected_delivery_date"]
    ).dt.days

    # Historical label: 1 = delayed, 0 = on time
    shipments["is_delayed"] = (
        shipments["delay_days"] > 0
    ).astype("Int64")

    return shipments


def prepare_supplier_performance(data: dict) -> pd.DataFrame:
    """Calculate historical supplier delivery performance."""

    shipments = pd.DataFrame(data["shipments"])

    if shipments.empty:
        return pd.DataFrame()

    shipments["departure_date"] = pd.to_datetime(
        shipments["departure_date"],
        errors="coerce",
    )

    shipments["expected_delivery_date"] = pd.to_datetime(
        shipments["expected_delivery_date"],
        errors="coerce",
    )

    shipments["actual_delivery_date"] = pd.to_datetime(
        shipments["actual_delivery_date"],
        errors="coerce",
    )

    # Only completed shipments can provide actual delay labels
    completed = shipments.dropna(
        subset=["actual_delivery_date"]
    ).copy()

    if completed.empty:
        return pd.DataFrame(
            columns=[
                "supplier_id",
                "total_shipments",
                "delayed_shipments",
                "on_time_shipments",
                "delay_rate",
                "average_delay_days",
            ]
        )

    completed["delay_days"] = (
        completed["actual_delivery_date"]
        - completed["expected_delivery_date"]
    ).dt.days

    completed["is_delayed"] = (
        completed["delay_days"] > 0
    )

    performance = completed.groupby("supplier_id").agg(
        total_shipments=("id", "count"),
        delayed_shipments=("is_delayed", "sum"),
        average_delay_days=("delay_days", "mean"),
    ).reset_index()

    performance["on_time_shipments"] = (
        performance["total_shipments"]
        - performance["delayed_shipments"]
    )

    performance["delay_rate"] = (
        performance["delayed_shipments"]
        / performance["total_shipments"]
    )

    return performance