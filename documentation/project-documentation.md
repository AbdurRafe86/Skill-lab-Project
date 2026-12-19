# Project Documentation – Property Rental and Lease Administration System

## 1. System Overview
The **Property Rental and Lease Administration System** is a full-stack commercial real-estate operations platform built with **Angular**, **Spring Boot**, and **MySQL**. It centralizes property portfolios, rental unit inventory, tenant records, lease lifecycles, and maintenance workflows.

## 2. Architecture
The application follows a decoupled 3-tier architecture:
- **Presentation Tier (Angular SPA)**: Responsive dashboard with sidebar navigation, reactive forms, Chart.js analytics, and `HttpClient` services communicating over REST/JSON.
- **Application Tier (Spring Boot REST API)**: Layered architecture (`controller` -> `service` -> `repository`) with Bean Validation (`jakarta.validation`), global exception handling (`@RestControllerAdvice`), and transactional business rule enforcement.
- **Data Tier (MySQL 8.x InnoDB)**: Normalized 5-table relational schema (`properties`, `rental_units`, `tenants`, `leases`, `maintenance_requests`) with foreign keys, check constraints, unique keys, and indexes.

## 3. Core Business Rules
1. **Unique Identifiers**: `property_code`, `tenant_code`, `lease_number`, and `(property_id, unit_number)` are enforced as unique in both the service layer and database schema.
2. **Overlapping Lease Prevention**: Before creating or updating an `ACTIVE` or `UPCOMING` lease, the backend checks `start_date <= existing.end_date AND end_date >= existing.start_date` for the target unit. Conflicts return HTTP `409 Conflict`.
3. **Automatic Unit Occupancy Synchronization**:
   - Creating or activating a lease sets the unit status to `OCCUPIED`.
   - Terminating or expiring a lease recalculates the unit status back to `VACANT` (if no other active lease exists).
   - Manual unit updates that contradict active lease records are rejected with HTTP `409 Conflict`.
4. **Maintenance Status Workflow**: Requests must start in `OPEN` and transition strictly in order: `OPEN` -> `ASSIGNED` -> `IN_PROGRESS` -> `RESOLVED`. Invalid transitions return HTTP `409 Conflict`.
5. **Referential Integrity & Safe Deletion**: Properties with units, units with lease/maintenance history, and tenants with lease/maintenance history cannot be hard-deleted; users can deactivate properties or tenants instead.
