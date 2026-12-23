import pandas as pd


def calculate_supplier_risk(
    supplier_features: pd.DataFrame,
    supplier_performance: pd.DataFrame,
) -> pd.DataFrame:
    """
    Calculate supplier risk scores from 0 to 100.

    Higher scores indicate greater risk.
    Missing delivery history is treated as unknown,
    not automatically as low risk.
    """

    if supplier_features.empty:
        return pd.DataFrame()

    risk_data = supplier_features.copy()

    # Merge historical delivery performance
    if not supplier_performance.empty:
        risk_data = risk_data.merge(
            supplier_performance,
            left_on="id",
            right_on="supplier_id",
            how="left",
        )
    else:
        risk_data["total_shipments"] = 0
        risk_data["delayed_shipments"] = 0
        risk_data["on_time_shipments"] = 0
        risk_data["delay_rate"] = pd.NA
        risk_data["average_delay_days"] = pd.NA

    # Initialise risk score
    risk_data["risk_score"] = 0.0

    # 1. Lead-time risk: maximum 30 points
    lead_time = pd.to_numeric(
        risk_data["lead_time_days"],
        errors="coerce",
    )

    risk_data["lead_time_risk"] = (
        lead_time.clip(lower=0, upper=30)
    )

    # 2. Historical delay risk: maximum 40 points
    risk_data["delay_risk"] = (
        risk_data["delay_rate"].fillna(0.5) * 40
    )

    # 3. Average delivery delay risk: maximum 20 points
    average_delay = pd.to_numeric(
        risk_data["average_delay_days"],
        errors="coerce",
    )

    risk_data["average_delay_risk"] = (
        average_delay.fillna(0)
        .clip(lower=0, upper=20)
    )

    # 4. Inactive supplier risk: 10 points
    risk_data["inactive_risk"] = (
        risk_data["is_active"].apply(
            lambda active: 0 if active else 10
        )
    )

    # Calculate total risk score
    risk_data["risk_score"] = (
        risk_data["lead_time_risk"]
        + risk_data["delay_risk"]
        + risk_data["average_delay_risk"]
        + risk_data["inactive_risk"]
    ).clip(upper=100)

    # Categorise risk
    def classify_risk(score):
        if score < 30:
            return "Low"
        elif score < 60:
            return "Medium"
        return "High"

    risk_data["risk_category"] = (
        risk_data["risk_score"].apply(classify_risk)
    )

    # Mark whether sufficient history exists
    risk_data["historical_data_available"] = (
        risk_data["total_shipments"].fillna(0) > 0
    )

    return risk_data[
        [
            "id",
            "supplier_code",
            "name",
            "lead_time_days",
            "total_shipments",
            "delayed_shipments",
            "delay_rate",
            "risk_score",
            "risk_category",
            "historical_data_available",
        ]
    ]