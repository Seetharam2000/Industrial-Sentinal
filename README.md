# Industrial Sentinel

**AI-Powered Supply Chain Risk Intelligence Platform**

Industrial Sentinel is an AI-powered supply chain management and risk intelligence platform designed to help organisations monitor suppliers, products and shipments, analyse operational risks, and predict potential shipment delays.

## Project Overview

The platform provides a backend system for managing supply chain entities and tracking shipment activities.

It combines traditional supply chain management capabilities with machine learning and risk analysis to identify potential supplier risks, analyse shipment delays and support data-driven operational decisions.

## Current Features

### Supplier Management
- Create, retrieve, update and delete supplier records.
- Store supplier information, contact details and lead times.
- Calculate supplier risk scores.
- Classify suppliers into Low, Medium and High risk categories.

### Product Management
- Manage product information and SKU details.
- Associate products with suppliers.
- Maintain product unit costs.

### Shipment Management
- Create and manage shipment records.
- Track shipment status and delivery dates.
- Associate shipments with suppliers.

### Shipment Item Management
- Add products to shipments.
- Maintain product quantities within shipments.

### Shipment Event Tracking
- Record shipment events and locations.
- Update shipment progress.
- Maintain event timestamps and descriptions.

### Machine Learning & Risk Intelligence
- Extract supply chain data from PostgreSQL.
- Perform feature engineering and supplier performance analysis.
- Train Logistic Regression and Random Forest classification models.
- Predict shipment delay probability.
- Calculate supplier risk scores.
- Analyse shipment delay risk.
- Generate an integrated supplier and shipment risk overview.

## Technology Stack

**Backend**
- Python
- FastAPI
- SQLAlchemy
- Pydantic

**Database**
- PostgreSQL

**Database Migrations**
- Alembic

**Machine Learning & Data Analysis**
- Pandas
- NumPy
- Scikit-learn
- Joblib

**Models**
- Logistic Regression
- Random Forest Classifier
- Rule-based Supplier Risk Scoring
- Rule-based Shipment Delay Analysis

**Development and Testing**
- Docker
- Swagger UI / OpenAPI
- Git and GitHub

**Planned Technologies**
- React
- Data Visualisation
- Intelligent Alerts
- Frontend Dashboard

## Machine Learning Architecture

### Dataset

The project uses the DataCo Smart Supply Chain dataset.

- Approximately 180,519 records.
- 53 original columns.
- Order-level aggregation for model training.
- Target variable: `Late_delivery_risk`.

Customer-identifying information is excluded from the model features.

### Data Processing
- Data extraction and preprocessing.
- Missing-value handling.
- Categorical feature encoding.
- Numerical feature scaling.
- Order-level feature aggregation.
- Training, validation and test splitting.

### Shipment Delay Prediction

Two classification algorithms are evaluated:

1. Logistic Regression
2. Random Forest Classifier

The Random Forest model is currently selected and saved using Joblib.

**Selected model evaluation:**
- Accuracy: approximately 65.65%
- ROC-AUC: approximately 0.7345
- Late-delivery precision: approximately 70%
- Late-delivery recall: approximately 70%
- Classification threshold: 0.42

The threshold was selected using validation data with a precision constraint.

These results are experimental and should not be interpreted as production-level performance. Further temporal validation and testing on representative operational data are required.

### Supplier Risk Intelligence

Supplier risk is calculated using a rule-based scoring system incorporating:
- Supplier lead time.
- Historical delay rate.
- Average shipment delay.
- Supplier activity status.

Suppliers are classified into:
- Low Risk
- Medium Risk
- High Risk

When historical shipment data is unavailable, provisional scoring is used.

### Shipment Risk Intelligence

Shipment risk analysis evaluates:
- Planned transit duration.
- Actual transit duration.
- Delivery delays.
- Shipment status.

The system identifies:
- On-time shipments.
- Delayed shipments.
- In-transit shipments.
- Currently delayed but undelivered shipments.

### Integrated Risk Intelligence

The integrated risk overview combines supplier risk scores and shipment risk analysis into a consolidated response.

It provides:
- Total supplier count.
- High-risk and medium-risk supplier counts.
- Total shipment count.
- Delayed shipment count.
- Supplier-to-shipment risk relationships.

## API Modules

| Module | Endpoint | Operations |
|---|---|---|
| Suppliers | `/api/v1/suppliers/` | CRUD |
| Products | `/api/v1/products/` | CRUD |
| Shipments | `/api/v1/shipments/` | CRUD |
| Shipment Items | `/api/v1/shipment-items/` | CRUD |
| Shipment Events | `/api/v1/shipment-events/` | CRUD |
| Shipment Prediction | `/api/v1/predictions/shipment-delay` | POST |
| Supplier Risk | `/api/v1/risk-intelligence/suppliers` | GET |
| Shipment Risk | `/api/v1/risk-intelligence/shipments` | GET |
| Integrated Risk Overview | `/api/v1/risk-intelligence/overview` | GET |

## Project Structure

```text
Industrial-Sentinel/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── routes/
│   │   │   └── deps.py
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── ml/
│   │       ├── data_extractor.py
│   │       ├── feature_engineering.py
│   │       ├── supplier_risk.py
│   │       ├── shipment_delay.py
│   │       ├── train.py
│   │       ├── prediction_service.py
│   │       └── artifacts/
│   ├── migrations/
│   └── requirements.txt
├── frontend/
├── data/
│   ├── raw/
│   └── processed/
├── docs/
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites
- Python 3.10+
- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Industrial-Sentinel
```

### 2. Navigate to the backend

```bash
cd backend
```

### 3. Create and activate a virtual environment

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure environment variables

Create a `.env` file inside the `backend` directory.

```env
POSTGRES_USER=your_database_user
POSTGRES_PASSWORD=your_database_password
POSTGRES_DB=supplychain_db
DATABASE_URL=your_database_connection_url
```

Do not commit your `.env` file or database credentials.

### 6. Start PostgreSQL

From the project root:

```bash
docker compose up -d
```

Ensure the database connection URL matches the port configured in `docker-compose.yml`.

### 7. Run database migrations

From the backend directory:

```bash
alembic upgrade head
```

### 8. Start the FastAPI server

```bash
python -m uvicorn app.main:app --reload
```

### 9. Access API documentation

Open:

`http://127.0.0.1:8000/docs`

## Testing

The backend has been tested using Swagger UI and Python-based validation commands.

Completed testing includes:
- CRUD operations for all five supply chain entities.
- Successful shipment delay prediction API execution.
- Supplier risk API execution.
- Shipment risk API execution.
- Integrated risk overview API execution.
- Empty supplier and shipment dataset handling.
- Supplier scoring without historical shipment data.
- On-time, delayed and in-transit shipment classification.
- Currently delayed shipment classification.
- Missing prediction feature validation.
- Invalid numerical input validation through Pydantic.

The current database contains limited sample records. Broader testing with multiple suppliers, shipments and historical records remains necessary.

## Development Roadmap

- [x] Phase 1 – Project setup, database architecture and Supplier/Product APIs
- [x] Phase 2 – Shipment, Shipment Item and Shipment Event APIs
- [x] Phase 3 – Machine Learning Foundation and Risk Intelligence APIs
- [ ] Phase 4 – Advanced Risk Intelligence and Intelligent Alerts
- [ ] Phase 5 – React Frontend Dashboard and Backend Integration
- [ ] Phase 6 – Comprehensive Testing, Deployment and Documentation

## Project Status

**Phase 3 completed: Backend Machine Learning and Risk Intelligence foundation implemented and tested.**

The project currently includes supply chain CRUD operations, shipment delay prediction, supplier risk scoring, shipment risk analysis and an integrated risk overview API.

Frontend development and further production-oriented validation are planned next.

### Automated Risk Alert Generation

Industrial Sentinel includes an automated risk alert engine that analyses supplier and shipment risks and generates alerts when predefined risk thresholds are reached.

**Endpoint:**
- `POST /api/v1/risk-intelligence/generate-alerts`

**Capabilities:**
- Detects medium, high, and critical supplier risks.
- Identifies delayed shipments and generates alerts.
- Prevents duplicate active alerts.
- Tracks alert lifecycle through open, acknowledged, and resolved statuses.
