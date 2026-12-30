# FORGEIQ

### AI-Powered Supply Chain Risk Intelligence Platform

FORGEIQ is an AI-powered supply chain management and risk intelligence platform designed to help organisations monitor suppliers, manage products and shipments, analyse operational risks, and predict potential shipment delays.

The platform combines machine learning, risk analysis, and real-time supply chain management workflows to support better operational decisions through a centralised dashboard.

## Live Deployment

- **Frontend:** https://industrial-sentinal1.vercel.app/login
- **Backend API:** https://forgeiq-backend-l0pi.onrender.com
- **API Documentation:** https://forgeiq-backend-l0pi.onrender.com/docs

## Features and Modules

FORGEIQ currently consists of eight integrated modules:

### 1. Dashboard
- Centralised overview of supply chain operations.
- Key metrics for suppliers, products, shipments, and alerts.
- Visual representation of operational and risk indicators.

### 2. Shipment Management
- Create, retrieve, update, and delete shipments.
- Track shipment status and delivery dates.
- Associate shipments with suppliers and products.

### 3. Shipment Event Tracking
- Record shipment events and locations.
- Track shipment progress through event timestamps.
- Maintain event descriptions and shipment history.

### 4. Supplier Management
- Manage supplier information and contact details.
- Track supplier lead times and activity status.
- Calculate supplier risk scores.
- Classify suppliers into Low, Medium, and High risk categories.

### 5. Product Management
- Manage product information and SKU details.
- Associate products with suppliers.
- Maintain product unit costs.

### 6. Shipment Delay Prediction
- Predict shipment delay probability using machine learning.
- Evaluate shipment-related features.
- Use a trained Random Forest classification model.

### 7. Risk Intelligence
- Analyse supplier performance and shipment risks.
- Identify delayed shipments and high-risk suppliers.
- Generate an integrated supplier and shipment risk overview.

### 8. Alerts
- Generate alerts based on supplier and shipment risk conditions.
- Identify elevated supplier risk and delayed shipments.
- Maintain a centralised view of generated alerts.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Machine Learning | Scikit-learn |
| Data Processing | Pandas, NumPy |
| Model Persistence | Joblib |
| Authentication | JWT, Argon2 password hashing |
| API Testing | Swagger UI, OpenAPI |
| Containerisation | Docker |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Database Hosting | Neon PostgreSQL |
| Version Control | Git, GitHub |

## Machine Learning Architecture

### Dataset

The project uses the DataCo Smart Supply Chain dataset.

- Approximately 180,519 records.
- 53 original columns.
- Target variable: `Late_delivery_risk`.
- Order-level aggregation for model training.

### Data Processing
- Data extraction and preprocessing.
- Missing-value handling.
- Categorical feature encoding.
- Numerical feature scaling.
- Feature engineering and aggregation.
- Training, validation, and test splitting.

### Shipment Delay Prediction

Two classification algorithms were evaluated:

1. Logistic Regression
2. Random Forest Classifier

The Random Forest model is currently selected and saved using Joblib.

**Recorded model evaluation:**

- Accuracy: Approximately 65.65%.
- ROC-AUC: Approximately 0.7345.
- Late-delivery precision: Approximately 70%.
- Late-delivery recall: Approximately 70%.
- Classification threshold: 0.42.

These results are experimental and require further validation using representative operational datasets.

### Supplier Risk Intelligence

Supplier risk scoring considers:

- Supplier lead time.
- Historical delay rate.
- Average shipment delay.
- Supplier activity status.

Suppliers are classified into Low, Medium, and High risk categories.

### Shipment Risk Intelligence

Shipment risk analysis evaluates:

- Planned transit duration.
- Actual transit duration.
- Delivery delays.
- Shipment status.

The system identifies on-time, delayed, in-transit, and currently delayed but undelivered shipments.

## Authentication and Security

FORGEIQ implements JWT-based authentication.

- Secure password hashing using Argon2.
- Login authentication.
- JWT access token generation.
- Protected backend API routes.
- Token-based frontend API requests.
- Automatic handling of unauthorised API responses.

## System Architecture

```text
                 USER
                   |
                   v
          REACT FRONTEND
              (Vercel)
                   |
              REST API
                   |
                   v
           FASTAPI BACKEND
               (Render)
                   |
          +--------+--------+
          |        |        |
          v        v        v
       JWT Auth  ML Engine  API Services
                   |
                   v
           POSTGRESQL DB
                (Neon)
```

## API Modules

All backend endpoints are versioned under `/api/v1`.

| Module | Endpoint |
|---|---|
| Authentication | `/api/v1/auth/login` |
| Suppliers | `/api/v1/suppliers/` |
| Products | `/api/v1/products/` |
| Shipments | `/api/v1/shipments/` |
| Shipment Items | `/api/v1/shipment-items/` |
| Shipment Events | `/api/v1/shipment-events/` |
| Shipment Prediction | `/api/v1/predictions/shipment-delay` |
| Supplier Risk | `/api/v1/risk-intelligence/suppliers` |
| Shipment Risk | `/api/v1/risk-intelligence/shipments` |
| Risk Overview | `/api/v1/risk-intelligence/overview` |
| Risk Alerts | `/api/v1/risk-intelligence/generate-alerts` |

For complete request and response specifications, refer to the deployed Swagger documentation.

## Project Structure

```text
Industrial-Sentinal/
│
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
│   │
│   ├── migrations/
│   ├── requirements.txt
│   └── create_admin.py
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── data/
├── docs/
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js and npm
- Docker Desktop
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Seetharam2000/Industrial-Sentinal.git
cd Industrial-Sentinal
```

### 2. Backend Setup

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the backend directory.

```env
POSTGRES_USER=your_database_user
POSTGRES_PASSWORD=your_database_password
POSTGRES_DB=supplychain_db
DATABASE_URL=your_postgresql_connection_url
JWT_SECRET_KEY=your_secure_secret
```

Never commit your `.env` file or expose database credentials and JWT secrets.

### 4. Start PostgreSQL

From the project root:

```bash
docker compose up -d
```

### 5. Run Database Migrations

From the backend directory:

```bash
alembic upgrade head
```

### 6. Start the Backend

```bash
python -m uvicorn app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

Swagger documentation:

`http://127.0.0.1:8000/docs`

### 7. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

## Deployment

The production platform is deployed using three services:

| Service | Platform | Purpose |
|---|---|---|
| Frontend | Vercel | React application hosting |
| Backend | Render | FastAPI application hosting |
| Database | Neon | Managed PostgreSQL database |

Production environment variables:

- `VITE_API_URL` – deployed backend URL, configured in Vercel.
- `DATABASE_URL` – Neon PostgreSQL connection URL, configured in Render.
- `JWT_SECRET_KEY` – secure JWT signing secret, configured in Render.

The frontend and backend communicate over HTTPS.

**Free-tier note:** Render's free web service may sleep after inactivity, resulting in a delay on the first request. Neon and Vercel are also subject to their respective free-tier limits.

## Testing

Completed testing includes:

- CRUD operations for supply chain entities.
- Shipment delay prediction API execution.
- Supplier risk API execution.
- Shipment risk API execution.
- Integrated risk overview.
- Automated risk alert generation.
- JWT authentication and protected API access.
- Frontend and backend integration.
- Hosted PostgreSQL connectivity.
- Migration of existing sample records to Neon.
- Live dashboard and module verification.

## Development Roadmap

- [x] Phase 1 – Project setup and database architecture.
- [x] Phase 2 – Supplier, Product, and Shipment APIs.
- [x] Phase 3 – Machine Learning and Risk Intelligence.
- [x] Phase 4 – Advanced Risk Intelligence and Alerts.
- [x] Phase 5 – React Frontend and Backend Integration.
- [x] Phase 6 – Authentication and Protected Routes.
- [x] Phase 7 – Production Database Setup and Migration.
- [x] Phase 8 – Cloud Deployment and Integration Testing.
- [ ] Phase 9 – Expanded Model Validation and Performance Optimisation.

## Project Status

**FORGEIQ is deployed and operational.**

The platform includes supply chain management, machine-learning-based shipment delay prediction, supplier and shipment risk intelligence, automated alerts, JWT authentication, and a deployed React dashboard integrated with a hosted PostgreSQL database.

---

**FORGEIQ — Turning Supply Chain Data into Actionable Intelligence.**
