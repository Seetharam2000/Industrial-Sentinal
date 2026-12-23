# Industrial Sentinel

**AI-Powered Supply Chain Risk Intelligence Platform**

Industrial Sentinel is a supply chain management and risk intelligence platform designed to help organisations monitor suppliers, products and shipments while building a foundation for intelligent supply chain risk analysis.

## Project Overview

The platform provides a backend system for managing supply chain entities and tracking shipment activities. Its planned intelligence layer will analyse supply chain data to identify potential risks, predict shipment delays and support better operational decisions.

## Current Features

### Supplier Management
- Create, retrieve, update and delete supplier records.
- Store supplier information, contact details and lead times.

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

**Development and Testing**
- Docker
- Swagger UI / OpenAPI
- Git and GitHub

**Planned Technologies**
- Machine Learning
- Data Analysis and Risk Prediction
- React-based frontend dashboard

## Project Structure

```text
Industrial-Sentinel/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── ml/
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

Create a `.env` file inside the `backend` directory and configure your PostgreSQL connection.

```env
POSTGRES_USER=your_database_user
POSTGRES_PASSWORD=your_database_password
POSTGRES_DB=supplychain_db
DATABASE_URL=your_database_connection_url
```

### 6. Start the PostgreSQL container

From the project root:

```bash
docker compose up -d
```

Ensure the database connection URL matches the port configured in `docker-compose.yml`.

### 7. Start the FastAPI server

From the `backend` directory:

```bash
uvicorn app.main:app --reload
```

### 8. Access API documentation

Open:

```text
http://127.0.0.1:8000/docs
```

## API Modules

| Module | Operations |
|---|---|
| Suppliers | CRUD |
| Products | CRUD |
| Shipments | CRUD |
| Shipment Items | CRUD |
| Shipment Events | CRUD |

## Development Roadmap

- [x] Phase 1 – Project setup, database architecture and Supplier/Product APIs
- [x] Phase 2 – Shipment, Shipment Item and Shipment Event APIs
- [ ] Phase 3 – Supply Chain Risk Intelligence and ML foundation
- [ ] Phase 4 – Risk Prediction Engine and Intelligent Alerts
- [ ] Phase 5 – Frontend Dashboard and Integration
- [ ] Phase 6 – Testing, Deployment and Documentation

## API Testing

All currently implemented backend CRUD endpoints have been tested through the interactive Swagger UI.

## Project Status

**Backend foundation completed. AI risk intelligence and frontend development are upcoming.**

## License

To be decided.
