
from pathlib import Path

import joblib
import pandas as pd


# Locate the saved model
ARTIFACT_PATH = (
    Path(__file__).resolve().parent
    / "artifacts"
    / "shipment_delay_model.joblib"
)

# Features must match the training dataset exactly
FEATURE_COLUMNS = [
    "scheduled_days",
    "shipping_mode",
    "payment_type",
    "customer_segment",
    "market",
    "order_region",
    "order_country",
    "item_count",
    "total_quantity",
    "average_discount",
    "maximum_discount",
    "average_product_price",
    "total_order_value",
    "order_month",
    "order_day_of_week",
]


# Load model once when this module is imported
artifact = joblib.load(ARTIFACT_PATH)

model = artifact["model"]
THRESHOLD = artifact["threshold"]
MODEL_NAME = artifact["model_name"]


def predict_shipment_delay(order_data: dict) -> dict:
    """
    Predict whether an order is likely to be delayed.

    order_data must contain all FEATURE_COLUMNS.
    """

    missing_features = [
        feature
        for feature in FEATURE_COLUMNS
        if feature not in order_data
    ]

    if missing_features:
        raise ValueError(
            f"Missing required features: {missing_features}"
        )

    # Arrange input features in the same order as training
    input_data = pd.DataFrame(
        [{feature: order_data[feature] for feature in FEATURE_COLUMNS}]
    )

    # Predict probability of late delivery (class 1)
    probabilities = model.predict_proba(input_data)[0]

    late_probability = float(probabilities[1])

    # Apply the validation-selected threshold
    predicted_label = int(late_probability >= THRESHOLD)

    if predicted_label == 1:
        prediction = "Likely Delayed"
    else:
        prediction = "Likely On Time"

    if late_probability >= 0.70:
        risk_level = "High"
    elif predicted_label == 1:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    return {
        "model": MODEL_NAME,
        "delay_probability": round(late_probability, 4),
        "threshold": THRESHOLD,
        "predicted_label": predicted_label,
        "prediction": prediction,
        "risk_level": risk_level,
    }
