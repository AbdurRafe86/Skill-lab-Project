# Entity-Relationship (ER) Diagram

## Property Rental and Lease Administration System

Database: `property_rental_db` (MySQL 8.x, InnoDB)

```mermaid
erDiagram
    PROPERTIES ||--o{ RENTAL_UNITS : "contains (1:N)"
    RENTAL_UNITS ||--o{ LEASES : "leased under (1:N over time)"
    TENANTS ||--o{ LEASES : "signs (1:N over time)"
    RENTAL_UNITS ||--o{ MAINTENANCE_REQUESTS : "receives (1:N)"
    TENANTS ||--o{ MAINTENANCE_REQUESTS : "reports (1:N)"

    PROPERTIES {
        BIGINT property_id PK "AUTO_INCREMENT"
        VARCHAR(30) property_code UK "NOT NULL"
        VARCHAR(150) property_name "NOT NULL"
        VARCHAR(60) property_type "NOT NULL"
        VARCHAR(255) address "NOT NULL"
        VARCHAR(100) city "NOT NULL"
        VARCHAR(120) manager_name "NOT NULL"
        BOOLEAN active "NOT NULL DEFAULT TRUE"
    }

    RENTAL_UNITS {
        BIGINT unit_id PK "AUTO_INCREMENT"
        BIGINT property_id FK "NOT NULL -> properties"
        VARCHAR(30) unit_number "NOT NULL"
        INT floor "NOT NULL"
        INT bedrooms "NOT NULL"
        DECIMAL(12_2) monthly_rent "NOT NULL"
        VARCHAR(30) unit_status "VACANT | OCCUPIED | UNDER_MAINTENANCE"
    }

    TENANTS {
        BIGINT tenant_id PK "AUTO_INCREMENT"
        VARCHAR(30) tenant_code UK "NOT NULL"
        VARCHAR(150) full_name "NOT NULL"
        VARCHAR(25) phone "NOT NULL"
        VARCHAR(150) email "NOT NULL"
        VARCHAR(255) current_address "NOT NULL"
        BOOLEAN active "NOT NULL DEFAULT TRUE"
    }

    LEASES {
        BIGINT lease_id PK "AUTO_INCREMENT"
        VARCHAR(40) lease_number UK "NOT NULL"
        BIGINT unit_id FK "NOT NULL -> rental_units"
        BIGINT tenant_id FK "NOT NULL -> tenants"
        DATE start_date "NOT NULL"
        DATE end_date "NOT NULL"
        DECIMAL(12_2) monthly_rent "NOT NULL"
        DECIMAL(12_2) deposit_amount "NOT NULL"
        VARCHAR(30) lease_status "ACTIVE | EXPIRED | TERMINATED | UPCOMING"
    }

    MAINTENANCE_REQUESTS {
        BIGINT request_id PK "AUTO_INCREMENT"
        BIGINT unit_id FK "NOT NULL -> rental_units"
        BIGINT tenant_id FK "NOT NULL -> tenants"
        DATE request_date "NOT NULL"
        VARCHAR(80) issue_category "NOT NULL"
        VARCHAR(1000) description "NOT NULL"
        VARCHAR(20) priority "LOW | MEDIUM | HIGH | URGENT"
        VARCHAR(20) status "OPEN | ASSIGNED | IN_PROGRESS | RESOLVED"
        VARCHAR(1000) resolution_notes "NULLABLE"
    }
```

## Relationship Summary & Cardinalities

| Relationship | Cardinality | Participation | Foreign Key | Delete Rule |
|---|---|---|---|---|
| `PROPERTIES` → `RENTAL_UNITS` | One-to-Many (1:N) | Mandatory on child (`unit` must belong to 1 `property`), Optional on parent (`property` may have 0+ units) | `rental_units.property_id` | `ON DELETE RESTRICT` |
| `RENTAL_UNITS` → `LEASES` | One-to-Many (1:N) | Mandatory on child (`lease` must reference 1 `unit`), Optional on parent (`unit` may have 0+ leases over time) | `leases.unit_id` | `ON DELETE RESTRICT` |
| `TENANTS` → `LEASES` | One-to-Many (1:N) | Mandatory on child (`lease` must reference 1 `tenant`), Optional on parent (`tenant` may have 0+ leases over time) | `leases.tenant_id` | `ON DELETE RESTRICT` |
| `RENTAL_UNITS` → `MAINTENANCE_REQUESTS` | One-to-Many (1:N) | Mandatory on child (`request` must reference 1 `unit`), Optional on parent | `maintenance_requests.unit_id` | `ON DELETE RESTRICT` |
| `TENANTS` → `MAINTENANCE_REQUESTS` | One-to-Many (1:N) | Mandatory on child (`request` must reference 1 `tenant`), Optional on parent | `maintenance_requests.tenant_id` | `ON DELETE RESTRICT` |
