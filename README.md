# BMS — Business Management & BI Platform (v1.0)

A full-stack, production-ready **Business Management System (BMS)** and **Business Intelligence (BI)** platform designed for multi-branch retail operations. Built with **FastAPI**, **PostgreSQL**, **Redis**, **Celery**, and **React (TypeScript + Tailwind CSS)**, BMS unifies transactional sales & inventory workflows, CRM, intelligent batch data import, advanced BI analytics, asynchronous reporting, and an AI CFO assistant in a single Dockerized stack.

---

## Key Features

### Core Operations & Multi-Branch Management
- **Sales & Inventory Management:** Multi-item invoices with atomic stock validation, automatic stock deduction, and historical `unit_price` / `cost_price` snapshots (`Numeric(18, 2)` for high-value Rial transactions).
- **Products & Categories:** Full CRUD with server-side search, price range & stock filtering, sorting, pagination, and live Rial/Toman price preview.
- **Multi-Branch Architecture & RBAC:** Strict role-based access control (`ADMIN` and `SALESPERSON`) with branch-level data isolation across sales, analytics, and exports.
- **CRM (Customer Management):** Unique phone-based customer profiles linked to sales, with automatic customer creation during bulk imports.

### Smart Data Import Pipeline
- **CSV & Excel (`.xlsx`) Ingestion:** Modular pipeline (`Parser → Validator → Mapper → Cleaner → Domain Mapper → Atomic Persistence`) supporting column aliases, duplicate detection, invalid-row filtering, and detailed cleaning reports.
- **Downloadable Template:** Ready-to-use UTF-8 CSV sample template directly from the UI.

### Dashboard & Business Intelligence (BI)
- **Executive Dashboard:** Real-time KPI cards (Total Sales, Net Profit, Profit Margin, Transactions, AOV, Average Daily Sales, Sold Units, Min/Max Invoice, Average CLV) with readable Rial formatting, date presets, branch filters, revenue trends, top products, category share, and proactive insights.
- **Advanced BI (`/analytics`):**
  - **Sales Forecasting:** 7 / 14 / 30-day expected revenue forecasting.
  - **RFM Customer Segmentation:** Automated classification into `VIP`, `Loyal`, `Regular`, `Needs Attention`, and `At Risk`.
  - **Market Basket / Cross-Selling:** Co-purchased product recommendations with frequency counts for bundling and merchandising.
  - **Inventory Run-Rate & Stockout Prediction:** Daily burn rate and estimated days remaining with configurable thresholds (`days_threshold`, `lookback_days`) and critical/warning severity indicators.
  - **Branch Comparison & Salesperson Performance (Admin):** Month-over-month revenue, profit, and transaction growth across branches and top-performing staff.

### Asynchronous Processing, Alerts & AI Assistant
- **Async Report Generation (Celery):** Non-blocking Excel (multi-sheet) and CSV report generation for Dashboard, Sales Trends, Product Performance, Category Performance, and Top Customers with job polling and download endpoints.
- **Automated System Alerts & Scheduled Jobs (Celery Beat):** Scheduled refresh of the `daily_branch_sales_mv` materialized view, automated detection of out-of-stock/low-stock products and at-risk customers, and an interactive Notification Center in the UI.
- **AI CFO & Data Chat (`/ai-assistant`):** On-demand executive Markdown reports and conversational Q&A grounded in live sales context (configurable Gemini model via OpenAI-compatible SDK).

### Security, Observability & Integrations
- **JWT Auth & Session Control:** Access + Refresh token rotation, Redis-backed token blacklisting on logout, and "Logout from All Devices".
- **Audit Logs (`/audit-logs`):** Immutable JSON-backed audit trail for sensitive operations (e.g., product price changes and bulk sales imports).
- **API Keys & Webhooks (`/settings`):** Admin-managed scoped `X-API-Key` credentials with revocation/expiration and outbound webhook endpoints dispatched via Celery.
- **System Health Monitoring (`/health`):** Live health checks for PostgreSQL, Redis, and Celery Worker.

---

## System Architecture

```text
                        ┌───────────────────────────────────────┐
                        │   Frontend (React + Vite + Nginx)     │
                        │        http://localhost:3000          │
                        └───────────────────┬───────────────────┘
                                            │ REST API (JWT / CORS)
                                            ▼
                        ┌───────────────────────────────────────┐
                        │      Backend API (FastAPI / Uvicorn)  │
                        │        http://localhost:8000          │
                        │   Router → Service → Repository       │
                        └───────┬───────────────────────┬───────┘
                                │                       │
                 SQLAlchemy ORM │                       │ Cache, Rate-Limit,
                 & Alembic      │                       │ Token Blacklist & Broker
                                ▼                       ▼
              ┌─────────────────────────┐     ┌─────────────────────────┐
              │   PostgreSQL 15         │     │        Redis 7          │
              │ (Tables + Materialized  │     │  (Cache + Celery Queue) │
              │  Views)                 │     └────────────┬────────────┘
              └─────────────▲───────────┘                  │
                            │                              ▼
                            │                 ┌─────────────────────────┐
                            └─────────────────┤  Celery Worker & Beat   │
                              Reports, Alerts │  (Async Exports, Hooks, │
                              & MV Refresh    │   Scheduled Tasks)      │
                                              └─────────────────────────┘
```

Architectural Decision Records (ADRs) are documented under [`docs/adr/`](docs/adr/):
- [ADR-001: Sale Domain Model](docs/adr/001-sale-domain-model.md)
- [ADR-002: Sale Service Layer](docs/adr/002-sale-service-layer.md)
- [ADR-003: Data Import Pipeline](docs/adr/ADR-003%20%E2%80%94%20Data%20Import%20Pipeline)
- [ADR-004: Analytics Architecture](docs/adr/ADR-004%20%E2%80%94%20Analytics%20Architecture)
- [ADR-005: Multi-Branch and CRM Architecture](docs/adr/005-multi-branch-and-crm.md)
- [ADR-006: Audit Logs System](docs/adr/006-audit-logs.md)

---

## Tech Stack

| Layer                | Technologies                                                                                                                  |
| :------------------- | :---------------------------------------------------------------------------------------------------------------------------- |
| **Backend**          | Python 3.12, FastAPI, SQLAlchemy 2, Alembic, Pydantic v2, Celery, SlowAPI, OpenPyXL                                           |
| **Data & Messaging** | PostgreSQL 15, Redis 7                                                                                                        |
| **Frontend**         | React 19, TypeScript, Vite, Tailwind CSS, Radix UI / shadcn, TanStack Query & Table, Recharts, Zustand, React Hook Form + Zod |
| **Testing & CI/CD**  | Pytest (140+ tests), Vitest (28 unit tests), ESLint, GitHub Actions                                                           |
| **Deployment**       | Docker (Multi-Stage Builds), Docker Compose, Nginx (SPA + Gzip + Asset Caching)                                               |

---

## Project Structure

```text
bms-backend/
├── .github/workflows/ci.yml   # Full-stack GitHub Actions CI (Backend Pytest + Frontend Lint/Test/Build)
├── alembic/                   # Database migrations (schema, indexes, materialized views)
├── app/
│   ├── core/                  # Config, JWT security, RBAC dependencies, cache, Redis, logging, rate limiting
│   ├── db/                    # SQLAlchemy engine, session factory, schema reference
│   ├── models/                # ORM models (User, Branch, Category, Product, Customer, Sale, Alert, AuditLog, APIKey, Webhook)
│   ├── repositories/          # Database query and persistence layer
│   ├── routers/               # FastAPI route controllers
│   ├── schemas/               # Pydantic request/response contracts
│   ├── services/              # Business logic (Sales, Analytics/BI, Data Import, Reporting, AI Assistant)
│   ├── worker/                # Celery app, background tasks, and beat schedule
│   └── main.py                # FastAPI entrypoint, middleware, and exception handlers
├── docs/adr/                  # Architecture Decision Records
├── frontend/
│   ├── src/
│   │   ├── components/        # Reusable UI primitives, layout, DataTable, Route guards, ExportReportButton
│   │   ├── features/          # Feature modules (dashboard, analytics, ai-assistant, products, sales, customers, branches, users, alerts, audit-logs, data-import, settings)
│   │   ├── hooks/             # React Query hooks
│   │   ├── services/          # Axios client (auto refresh) & API wrappers
│   │   ├── store/             # Zustand auth store
│   │   ├── types/             # TypeScript domain contracts
│   │   └── utils/             # Currency/date formatting, error parsing, params, Vitest unit tests
│   ├── Dockerfile             # Multi-stage Node 22 + Nginx Alpine image
│   └── nginx.conf             # SPA routing, gzip compression, and static asset caching
├── tests/                     # Backend automated test suite (Pytest)
├── create_admin.py            # Initial Admin user & default branch bootstrapper
├── Dockerfile                 # Multi-stage Python 3.12 backend image
├── docker-compose.yml         # Full-stack orchestration (db, redis, app, celery_worker, celery_beat, frontend)
├── FRONTEND_INTEGRATION.md    # Frontend-Backend API contract guide
└── requirements.txt           # Python dependencies
```

---

## Quick Start

### Option 1: Docker Compose (Recommended)

Run the entire stack (PostgreSQL, Redis, FastAPI, Celery Worker, Celery Beat, and Nginx Frontend) with a single command:

1. **Optional:** Create a `.env` file in the repository root if you want to enable the AI Assistant (`AI_API_KEY`):
   ```powershell
   Copy-Item .env.example .env
   ```
2. **Build and start all services:**
   ```bash
   docker compose up --build
   ```
   Alembic migrations run automatically when the `app` container starts.
3. **Create the initial Admin user** (in a second terminal):
   ```bash
   docker compose exec app python create_admin.py
   ```
   Default bootstrap credentials:
   - **Email:** `admin@example.com`
   - **Password:** `admin123`
4. **Access the platform:**
   - **Web Application:** `http://localhost:3000`
   - **Swagger API Docs:** `http://localhost:8000/docs`
   - **ReDoc:** `http://localhost:8000/redoc`
   - **Health Endpoint:** `http://localhost:8000/health`

To stop all containers cleanly (without deleting PostgreSQL data):

```bash
docker compose down
```

---

### Option 2: Local Development

#### Prerequisites
- Python 3.12+
- Node.js 22+
- PostgreSQL 15+ and Redis 7+ running locally

#### 1. Backend Setup
```powershell
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Update `.env` with your local `DATABASE_URL`, `REDIS_URL`, `SECRET_KEY`, and optional `AI_API_KEY` / `AI_MODEL`:

```env
DATABASE_URL=postgresql+psycopg://postgres:1122@localhost:5432/bms_db
SECRET_KEY=replace-with-a-strong-random-secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
SQL_ECHO=false
REDIS_URL=redis://localhost:6379/0
AI_API_KEY=your-ai-api-key
AI_MODEL=gemini-2.5-flash
```

Apply database migrations and create the initial Admin account:

```bash
alembic upgrade head
python create_admin.py
```

Start the API server (and optionally Celery Worker & Beat in separate terminals):

```bash
uvicorn app.main:app --reload
celery -A app.worker.celery_app worker --loglevel=info --pool=solo
celery -A app.worker.celery_app beat --loglevel=info
```

#### 2. Frontend Setup
```powershell
cd frontend
Copy-Item .env.example .env
npm ci
npm run dev
```

The development UI runs at `http://localhost:5173` and connects to `http://localhost:8000`.

---

## Testing & Quality Checks

### Backend Tests (Pytest)
Ensure your test PostgreSQL database (`test_bms_db`, configurable via `TEST_DATABASE_URL`) exists, then run:

```bash
python -m pytest
```

### Frontend Unit Tests, Lint & Production Build
```bash
cd frontend
npm run test
npm run lint
npm run build
```

### Continuous Integration
GitHub Actions (`.github/workflows/ci.yml`) automatically runs two parallel jobs on every push and pull request to `main`:
- **`backend-test`:** Provisions PostgreSQL 15 & Redis 7 services and executes `python -m pytest`.
- **`frontend-check`:** Runs `npm ci`, `npm run lint`, `npm run test`, and `npm run build`.

---

## API Reference & Integration

- **Interactive OpenAPI / Swagger UI:** `http://localhost:8000/docs`
- **Frontend Integration Contract:** See [`FRONTEND_INTEGRATION.md`](FRONTEND_INTEGRATION.md) for authentication flows, pagination envelopes, error structures, rate limits, async report polling, and the complete v1.0 endpoint summary.