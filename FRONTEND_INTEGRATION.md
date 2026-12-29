# Frontend Integration Guide (BMS v1.0)

This guide documents the HTTP API contract between the BMS FastAPI backend (`http://localhost:8000`) and the React frontend (`http://localhost:3000` in Docker / `http://localhost:5173` in local Vite dev).

---

## 1. Interactive API Documentation
All endpoints, query parameters, and Pydantic schemas are auto-documented and testable at:
- **Swagger UI:** `http://localhost:8000/docs`
- **ReDoc:** `http://localhost:8000/redoc`

---

## 2. Authentication & Session Flow (JWT + Redis)
BMS uses OAuth2 Password Flow with short-lived Access Tokens and Refresh Tokens backed by Redis session tracking.

1. **Login (`POST /auth/login`):** Send `username` (email) and `password` as `application/x-www-form-urlencoded`.
2. **Tokens:** Response returns `access_token`, `refresh_token`, and `token_type: "bearer"`.
3. **Authorized Requests:** Include the access token header on all protected routes:
   ```http
   Authorization: Bearer <access_token>
   ```
4. **Current User Profile (`GET /auth/me`):** Fetch authenticated user `id`, `full_name`, `email`, `role` (`ADMIN` or `SALESPERSON`), and `branch_id`.
5. **Token Refresh (`POST /auth/refresh`):** On `401 Unauthorized`, send `{ "refresh_token": "<token>" }` to obtain a fresh `access_token`.
6. **Logout (`POST /auth/logout`):** Sends `{ "refresh_token": "<token or null>" }`, blacklists the active access token in Redis, and revokes the refresh token.
7. **Logout All Devices (`POST /auth/logout-all`):** Invalidates all active refresh tokens and sessions for the current user across every device.

*External service integrations may also authenticate with an Admin-issued `X-API-Key` header.*

---

## 3. Standard Response Formats

### Paginated Lists
Paginated endpoints (e.g., `GET /products`) return:
```json
{
  "items": [],
  "total": 150,
  "page": 1,
  "size": 20,
  "pages": 8
}
```

### Error Envelopes
Domain and validation errors follow one of three consistent structures handled centrally by the frontend (`src/utils/error.ts`):
- **Custom Domain / Integrity Errors (400 / 404 / 409):**
  ```json
  {
    "success": false,
    "error": "Human readable error message"
  }
  ```
- **FastAPI `HTTPException`:**
  ```json
  {
    "detail": "Resource not found"
  }
  ```
- **Pydantic Validation Error (422):**
  ```json
  {
    "detail": [
      {
        "loc": ["body", "price"],
        "msg": "Input should be greater than 0",
        "type": "greater_than"
      }
    ]
  }
  ```

---

## 4. Complete v1.0 Endpoint Summary

### Authentication & Health
| Method | Endpoint           | Access | Description                                         |
| :----- | :----------------- | :----- | :-------------------------------------------------- |
| `POST` | `/auth/login`      | Public | Authenticate user and issue Access + Refresh tokens |
| `POST` | `/auth/refresh`    | Public | Exchange refresh token for a new access token       |
| `POST` | `/auth/logout`     | Auth   | Revoke current session and blacklist access token   |
| `POST` | `/auth/logout-all` | Auth   | Revoke all active sessions for the current user     |
| `GET`  | `/auth/me`         | Auth   | Fetch current user profile, role, and `branch_id`   |
| `GET`  | `/health`          | Public | Check PostgreSQL, Redis, and Celery Worker health   |

### Core Domain Modules
| Method                   | Endpoint                    | Access | Description                                              |
| :----------------------- | :-------------------------- | :----- | :------------------------------------------------------- |
| `GET` / `POST`           | `/products`                 | Auth   | List (filtered & paginated) or create products           |
| `GET` / `PUT` / `DELETE` | `/products/{product_id}`    | Auth   | Read, update (audits price changes), or delete a product |
| `GET` / `POST`           | `/sales`                    | Auth   | List sales or record a multi-item invoice                |
| `GET` / `DELETE`         | `/sales/{sale_id}`          | Auth   | View or delete a sale                                    |
| `GET` / `POST`           | `/customers`                | Auth   | List or create CRM customer profiles                     |
| `GET` / `POST`           | `/categories`               | Admin  | List or create product categories                        |
| `GET` / `PUT` / `DELETE` | `/categories/{category_id}` | Admin  | Manage a specific category                               |
| `GET` / `POST`           | `/branches`                 | Admin  | List or create store branches                            |
| `GET` / `PUT` / `DELETE` | `/branches/{branch_id}`     | Admin  | Manage a specific branch                                 |
| `GET` / `POST`           | `/users`                    | Admin  | List or create staff accounts                            |
| `GET` / `PUT` / `DELETE` | `/users/{user_id}`          | Admin  | Manage a specific user                                   |

### Data Import (File Upload)
| Method | Endpoint        | Access | Description                                                                                                      |
| :----- | :-------------- | :----- | :--------------------------------------------------------------------------------------------------------------- |
| `POST` | `/import/sales` | Admin  | Upload `.csv` or `.xlsx` (`multipart/form-data`, field `file`, max 10 MB) and receive a cleaning & import report |

### Analytics, BI & AI Assistant
| Method | Endpoint                              | Access | Description                                                                         |
| :----- | :------------------------------------ | :----- | :---------------------------------------------------------------------------------- |
| `GET`  | `/analytics/dashboard`                | Auth   | Aggregated KPI metrics, trends, and top 5 products (cached 5 min)                   |
| `GET`  | `/analytics/metrics`                  | Auth   | Summary financial & operational metrics                                             |
| `GET`  | `/analytics/trends`                   | Auth   | Time-series revenue trends (`daily`, `weekly`, `monthly`, `yearly`)                 |
| `GET`  | `/analytics/products/performance`     | Auth   | Top products by revenue and quantity                                                |
| `GET`  | `/analytics/categories/performance`   | Auth   | Revenue share by category                                                           |
| `GET`  | `/analytics/customers/top`            | Auth   | Top customers by revenue and profit                                                 |
| `GET`  | `/analytics/customers/rfm`            | Auth   | RFM customer segmentation                                                           |
| `GET`  | `/analytics/forecast`                 | Auth   | Expected revenue forecast for `1..30` days (cached 12h)                             |
| `GET`  | `/analytics/cross-selling`            | Auth   | Market basket co-purchase recommendations (`product_id`, `limit_per_product`)       |
| `GET`  | `/analytics/inventory-alerts`         | Auth   | Daily run-rate & days-remaining stockout alerts (`days_threshold`, `lookback_days`) |
| `GET`  | `/analytics/insights`                 | Auth   | Rule-based proactive business insights                                              |
| `GET`  | `/analytics/branches/compare`         | Admin  | Month-over-month branch comparison                                                  |
| `GET`  | `/analytics/salespersons/performance` | Admin  | Top salespersons performance                                                        |
| `GET`  | `/analytics/ai-insights`              | Auth   | On-demand AI CFO Markdown report (last 30 days)                                     |
| `POST` | `/analytics/ai-chat`                  | Auth   | Conversational Q&A over live business context (`{ "query": "..." }`)                |

*Note: `SALESPERSON` requests are automatically scoped to their own `branch_id` on the backend; `ADMIN` users may pass an optional `branch_id` query parameter.*

### Async Report Exports (Celery)
1. Trigger any export endpoint to receive `{ "job_id": "..." }`:
   - `GET /analytics/dashboard/export` (Multi-sheet Excel)
   - `GET /analytics/trends/export?export_format=csv|excel`
   - `GET /analytics/products/performance/export?export_format=csv|excel`
   - `GET /analytics/categories/performance/export?export_format=csv|excel`
   - `GET /analytics/customers/top/export?export_format=csv|excel`
2. Poll `GET /reports/status/{job_id}` until `status` is `SUCCESS` (or `FAILURE`).
3. Download the generated file from `GET /reports/download/{job_id}` as a `blob`.

### Alerts, Audit Logs & System Settings (Admin)
| Method         | Endpoint                    | Access | Description                                         |
| :------------- | :-------------------------- | :----- | :-------------------------------------------------- |
| `GET`          | `/alerts`                   | Admin  | List system alerts (`unread_only`, `skip`, `limit`) |
| `PUT`          | `/alerts/{alert_id}/read`   | Admin  | Mark an alert as read                               |
| `GET`          | `/audit-logs`               | Admin  | List audit trail records (`skip`, `limit`)          |
| `GET` / `POST` | `/api-keys`                 | Admin  | List or create scoped API keys                      |
| `POST`         | `/api-keys/{key_id}/revoke` | Admin  | Revoke an active API key                            |
| `GET` / `POST` | `/webhooks`                 | Admin  | List or register outbound webhook URLs              |
| `DELETE`       | `/webhooks/{webhook_id}`    | Admin  | Delete a webhook endpoint                           |

---

## 5. Rate Limiting
IP-based rate limits (`slowapi`) protect critical endpoints and return `429 Too Many Requests` when exceeded:
- `POST /auth/login`: `5/minute`
- `POST /import/sales`: `5/minute`
- `GET /analytics/ai-insights`: `5/minute`
- `POST /analytics/ai-chat`: `10/minute`
- `GET /analytics/branches/compare`: `10/minute`
- Other `/analytics/*` endpoints: `20/minute`