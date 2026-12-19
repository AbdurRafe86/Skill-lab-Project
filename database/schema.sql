-- ============================================================================
-- Property Rental and Lease Administration System
-- Database Schema (MySQL 8.x / InnoDB)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS property_rental_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE property_rental_db;

-- Drop tables in reverse dependency order for clean re-initialization
DROP TABLE IF EXISTS maintenance_requests;
DROP TABLE IF EXISTS leases;
DROP TABLE IF EXISTS tenants;
DROP TABLE IF EXISTS rental_units;
DROP TABLE IF EXISTS properties;

-- ----------------------------------------------------------------------------
-- 1. PROPERTIES
-- ----------------------------------------------------------------------------
CREATE TABLE properties (
    property_id   BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_code VARCHAR(30)  NOT NULL,
    property_name VARCHAR(150) NOT NULL,
    property_type VARCHAR(60)  NOT NULL,
    address       VARCHAR(255) NOT NULL,
    city          VARCHAR(100) NOT NULL,
    manager_name  VARCHAR(120) NOT NULL,
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    CONSTRAINT uk_properties_code UNIQUE (property_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_properties_type ON properties (property_type);
CREATE INDEX idx_properties_city ON properties (city);
CREATE INDEX idx_properties_active ON properties (active);

-- ----------------------------------------------------------------------------
-- 2. RENTAL UNITS
-- ----------------------------------------------------------------------------
CREATE TABLE rental_units (
    unit_id      BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id  BIGINT         NOT NULL,
    unit_number  VARCHAR(30)    NOT NULL,
    floor        INT            NOT NULL,
    bedrooms     INT            NOT NULL,
    monthly_rent DECIMAL(12, 2) NOT NULL,
    unit_status  VARCHAR(30)    NOT NULL DEFAULT 'VACANT',
    CONSTRAINT fk_rental_units_property
        FOREIGN KEY (property_id) REFERENCES properties (property_id)
        ON UPDATE RESTRICT ON DELETE RESTRICT,
    CONSTRAINT uk_rental_units_property_number UNIQUE (property_id, unit_number),
    CONSTRAINT chk_rental_units_rent CHECK (monthly_rent > 0),
    CONSTRAINT chk_rental_units_bedrooms CHECK (bedrooms >= 0),
    CONSTRAINT chk_rental_units_status CHECK (unit_status IN ('VACANT', 'OCCUPIED', 'UNDER_MAINTENANCE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_rental_units_property ON rental_units (property_id);
CREATE INDEX idx_rental_units_status ON rental_units (unit_status);

-- ----------------------------------------------------------------------------
-- 3. TENANTS
-- ----------------------------------------------------------------------------
CREATE TABLE tenants (
    tenant_id       BIGINT AUTO_INCREMENT PRIMARY KEY,
    tenant_code     VARCHAR(30)  NOT NULL,
    full_name       VARCHAR(150) NOT NULL,
    phone           VARCHAR(25)  NOT NULL,
    email           VARCHAR(150) NOT NULL,
    current_address VARCHAR(255) NOT NULL,
    active          BOOLEAN      NOT NULL DEFAULT TRUE,
    CONSTRAINT uk_tenants_code UNIQUE (tenant_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_tenants_name ON tenants (full_name);
CREATE INDEX idx_tenants_email ON tenants (email);
CREATE INDEX idx_tenants_active ON tenants (active);

-- ----------------------------------------------------------------------------
-- 4. LEASES
-- ----------------------------------------------------------------------------
CREATE TABLE leases (
    lease_id       BIGINT AUTO_INCREMENT PRIMARY KEY,
    lease_number   VARCHAR(40)    NOT NULL,
    unit_id        BIGINT         NOT NULL,
    tenant_id      BIGINT         NOT NULL,
    start_date     DATE           NOT NULL,
    end_date       DATE           NOT NULL,
    monthly_rent   DECIMAL(12, 2) NOT NULL,
    deposit_amount DECIMAL(12, 2) NOT NULL,
    lease_status   VARCHAR(30)    NOT NULL,
    CONSTRAINT uk_leases_number UNIQUE (lease_number),
    CONSTRAINT fk_leases_unit
        FOREIGN KEY (unit_id) REFERENCES rental_units (unit_id)
        ON UPDATE RESTRICT ON DELETE RESTRICT,
    CONSTRAINT fk_leases_tenant
        FOREIGN KEY (tenant_id) REFERENCES tenants (tenant_id)
        ON UPDATE RESTRICT ON DELETE RESTRICT,
    CONSTRAINT chk_leases_dates CHECK (start_date < end_date),
    CONSTRAINT chk_leases_rent CHECK (monthly_rent > 0),
    CONSTRAINT chk_leases_deposit CHECK (deposit_amount >= 0),
    CONSTRAINT chk_leases_status CHECK (lease_status IN ('ACTIVE', 'EXPIRED', 'TERMINATED', 'UPCOMING'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_leases_unit ON leases (unit_id);
CREATE INDEX idx_leases_tenant ON leases (tenant_id);
CREATE INDEX idx_leases_status ON leases (lease_status);
CREATE INDEX idx_leases_dates ON leases (start_date, end_date);

-- ----------------------------------------------------------------------------
-- 5. MAINTENANCE REQUESTS
-- ----------------------------------------------------------------------------
CREATE TABLE maintenance_requests (
    request_id       BIGINT AUTO_INCREMENT PRIMARY KEY,
    unit_id          BIGINT        NOT NULL,
    tenant_id        BIGINT        NOT NULL,
    request_date     DATE          NOT NULL,
    issue_category   VARCHAR(80)   NOT NULL,
    description      VARCHAR(1000) NOT NULL,
    priority         VARCHAR(20)   NOT NULL,
    status           VARCHAR(20)   NOT NULL DEFAULT 'OPEN',
    resolution_notes VARCHAR(1000) NULL,
    CONSTRAINT fk_maintenance_unit
        FOREIGN KEY (unit_id) REFERENCES rental_units (unit_id)
        ON UPDATE RESTRICT ON DELETE RESTRICT,
    CONSTRAINT fk_maintenance_tenant
        FOREIGN KEY (tenant_id) REFERENCES tenants (tenant_id)
        ON UPDATE RESTRICT ON DELETE RESTRICT,
    CONSTRAINT chk_maintenance_priority CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
    CONSTRAINT chk_maintenance_status CHECK (status IN ('OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_maintenance_unit ON maintenance_requests (unit_id);
CREATE INDEX idx_maintenance_tenant ON maintenance_requests (tenant_id);
CREATE INDEX idx_maintenance_status ON maintenance_requests (status);
CREATE INDEX idx_maintenance_priority ON maintenance_requests (priority);
CREATE INDEX idx_maintenance_date ON maintenance_requests (request_date);
