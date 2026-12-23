
import pandas as pd
import joblib
from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression

from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    roc_auc_score,
    precision_score,
    recall_score
)


# Dataset and artifact paths
PROJECT_ROOT = Path(__file__).resolve().parents[3]

DATASET_PATH = (
    PROJECT_ROOT / "data" / "raw" / "DataCoSupplyChainDataset.csv"
)

ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"


# Step 1: Prepare order-level dataset
def prepare_order_dataset():

    df = pd.read_csv(DATASET_PATH, encoding="latin1")

    # Keep completed orders
    df = df[df["Order Status"] == "COMPLETE"].copy()

    # Convert order date
    df["order date (DateOrders)"] = pd.to_datetime(
        df["order date (DateOrders)"],
        errors="coerce"
    )

    # Aggregate item-level records into order-level records
    order_data = df.groupby("Order Id").agg(
        scheduled_days=("Days for shipment (scheduled)", "first"),
        shipping_mode=("Shipping Mode", "first"),
        payment_type=("Type", "first"),
        customer_segment=("Customer Segment", "first"),
        market=("Market", "first"),
        order_region=("Order Region", "first"),
        order_country=("Order Country", "first"),

        item_count=("Order Item Id", "count"),
        total_quantity=("Order Item Quantity", "sum"),
        average_discount=("Order Item Discount", "mean"),
        maximum_discount=("Order Item Discount", "max"),
        average_product_price=("Product Price", "mean"),
        total_order_value=("Order Item Total", "sum"),

        order_date=("order date (DateOrders)", "first"),
        late_delivery_risk=("Late_delivery_risk", "first")
    ).reset_index()

    # Extract date features
    order_data["order_month"] = order_data["order_date"].dt.month
    order_data["order_day_of_week"] = (
        order_data["order_date"].dt.dayofweek
    )

    # Remove identifiers and raw date
    order_data = order_data.drop(
        columns=["order_date", "Order Id"]
    )

    return order_data


# Step 2: Prepare data and train models
def train_model():

    order_data = prepare_order_dataset()

    X = order_data.drop(columns=["late_delivery_risk"])
    y = order_data["late_delivery_risk"]

    categorical_columns = X.select_dtypes(
        include=["object"]
    ).columns.tolist()

    numerical_columns = X.select_dtypes(
        include=["number"]
    ).columns.tolist()

    print("\nFEATURE PREPARATION")
    print("Total records:", len(X))
    print("Categorical columns:", categorical_columns)
    print("Numerical columns:", numerical_columns)

    # 70% training, 15% validation, 15% testing
    X_train, X_temp, y_train, y_temp = train_test_split(
        X,
        y,
        test_size=0.30,
        random_state=42,
        stratify=y
    )

    X_val, X_test, y_val, y_test = train_test_split(
        X_temp,
        y_temp,
        test_size=0.50,
        random_state=42,
        stratify=y_temp
    )

    print("\nTHREE-WAY DATA SPLIT")
    print("Training records:", len(X_train))
    print("Validation records:", len(X_val))
    print("Testing records:", len(X_test))

    # Numerical preprocessing
    numerical_transformer = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler())
    ])

    # Categorical preprocessing
    categorical_transformer = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore"))
    ])

    # Combine preprocessing
    preprocessor = ColumnTransformer(transformers=[
        ("num", numerical_transformer, numerical_columns),
        ("cat", categorical_transformer, categorical_columns)
    ])

    # Define models
    models = {
        "Logistic Regression": LogisticRegression(
            max_iter=1000,
            random_state=42
        ),

        "Random Forest": RandomForestClassifier(
            n_estimators=200,
            max_depth=15,
            min_samples_split=5,
            random_state=42,
            n_jobs=-1
        )
    }

    # Step 3: Train, tune and evaluate both models
    for model_name, classifier in models.items():

        model = Pipeline(steps=[
            ("preprocessor", preprocessor),
            ("classifier", classifier)
        ])

        print(f"\nTraining {model_name}...")

        # Train using training data
        model.fit(X_train, y_train)

        # Get validation probabilities
        val_probability = model.predict_proba(X_val)[:, 1]

        # Select threshold with at least 70% precision
        best_threshold = None
        best_recall = -1
        best_precision = 0

        for threshold in [i / 100 for i in range(30, 71)]:

            val_pred = (
                val_probability >= threshold
            ).astype(int)

            score_precision = precision_score(
                y_val,
                val_pred,
                zero_division=0
            )

            score_recall = recall_score(
                y_val,
                val_pred,
                zero_division=0
            )

            if (
                score_precision >= 0.70
                and score_recall > best_recall
            ):
                best_recall = score_recall
                best_precision = score_precision
                best_threshold = threshold

        print("\nVALIDATION RESULTS")

        if best_threshold is None:
            print("No threshold achieved the 70% precision requirement.")
            print("Using default threshold of 0.50.")
            best_threshold = 0.50
        else:
            print("Selected threshold:", best_threshold)
            print("Validation precision:", best_precision)
            print("Validation recall:", best_recall)

        # Evaluate on untouched test data
        test_probability = model.predict_proba(X_test)[:, 1]

        test_pred = (
            test_probability >= best_threshold
        ).astype(int)

        print(f"\n{'=' * 15} {model_name} {'=' * 15}")

        print("Test threshold:", best_threshold)
        print("Test Accuracy:", accuracy_score(y_test, test_pred))
        print("Test ROC-AUC:", roc_auc_score(y_test, test_probability))

        print("\nTEST CLASSIFICATION REPORT")
        print(classification_report(
            y_test,
            test_pred,
            zero_division=0
        ))

        print("\nTEST CONFUSION MATRIX")
        print(confusion_matrix(y_test, test_pred))

        # Step 4: Save the selected Random Forest model
        if model_name == "Random Forest":

            ARTIFACTS_DIR.mkdir(
                parents=True,
                exist_ok=True
            )

            model_path = (
                ARTIFACTS_DIR / "shipment_delay_model.joblib"
            )

            joblib.dump(
                {
                    "model": model,
                    "threshold": best_threshold,
                    "model_name": model_name
                },
                model_path
            )

            print("\nMODEL SAVED SUCCESSFULLY")
            print("Location:", model_path)


if __name__ == "__main__":
    train_model()
