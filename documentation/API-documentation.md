# REST API Documentation

Base URL: `http://localhost:8080/api`

All endpoints accept and return `application/json`.

## Standard Error Response Format

```json
{
  "timestamp": "2026-12-20T10:15:30Z",
  "status": 409,
  "error": "Conflict",
  "message": "Unit already has an overlapping ACTIVE lease (LSE-2026-001 from 2026-01-15 to 2027-01-14).",
  "path": "/api/leases",
  "fieldErrors": null
}
```

### HTTP Status Codes

- `200 OK` – Successful GET or PUT
- `201 Created` – Successful POST
- `204 No Content` – Successful DELETE
- `400 Bad Request` – Bean validation failure or invalid date/amount rule
- `404 Not Found` – Requested entity ID does not exist
- `409 Conflict` – Duplicate code/number, overlapping lease, invalid status transition, or restricted deletion
- `500 Internal Server Error` – Unexpected server error

---

## 1. Properties (`/api/properties`)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/properties` | List all properties with unit counts |
| GET | `/api/properties/{id}` | Get property by ID |
| POST | `/api/properties` | Create a new property |
| PUT | `/api/properties/{id}` | Update property details |
| DELETE | `/api/properties/{id}` | Delete property (rejected with 409 if it has rental units) |

## 2. Rental Units (`/api/units`)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/units` | List all rental units (optional `?propertyId={id}` filter) |
| GET | `/api/units/{id}` | Get rental unit by ID |
| POST | `/api/units` | Create a new rental unit (cannot be created directly as `OCCUPIED`) |
| PUT | `/api/units/{id}` | Update rental unit (rejects status contradicting active leases) |
| DELETE | `/api/units/{id}` | Delete unit (rejected with 409 if it has lease or maintenance history) |

## 3. Tenants (`/api/tenants`)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tenants` | List all tenants |
| GET | `/api/tenants/{id}` | Get tenant by ID |
| GET | `/api/tenants/{id}/leases` | Get lease history for a tenant |
| GET | `/api/tenants/{id}/maintenance-requests` | Get maintenance requests submitted by a tenant |
| POST | `/api/tenants` | Register a new tenant |
| PUT | `/api/tenants/{id}` | Update tenant information |
| DELETE | `/api/tenants/{id}` | Delete tenant (rejected with 409 if they have lease or maintenance history) |

## 4. Leases (`/api/leases`)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/leases` | List all leases (automatically syncs expired/due upcoming leases) |
| GET | `/api/leases/{id}` | Get lease by ID |
| POST | `/api/leases` | Create a lease (validates dates, amounts, and checks overlapping leases -> 409) |
| PUT | `/api/leases/{id}` | Update/renew/terminate a lease and recalculate unit status |
| DELETE | `/api/leases/{id}` | Delete a non-active lease and recalculate unit status |

## 5. Maintenance Requests (`/api/maintenance-requests`)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/maintenance-requests` | List all maintenance requests |
| GET | `/api/maintenance-requests/{id}` | Get maintenance request by ID |
| POST | `/api/maintenance-requests` | Create a new maintenance request (must start as `OPEN`) |
| PUT | `/api/maintenance-requests/{id}` | Update request / advance workflow (`OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED`) |
| DELETE | `/api/maintenance-requests/{id}` | Delete a maintenance request |

## 6. Dashboard (`/api/dashboard`)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/summary` | KPI counts and 5 most recent leases |
| GET | `/api/dashboard/occupancy` | Unit occupancy counts, properties by type, lease status distribution |
| GET | `/api/dashboard/expiring-leases?days=45` | Active leases expiring within the next `days` |
| GET | `/api/dashboard/maintenance-summary` | Maintenance counts by status/priority and recent requests |
