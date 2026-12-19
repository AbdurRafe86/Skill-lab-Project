# Property Rental and Lease Administration System

## 1. Project Introduction
The **Property Rental and Lease Administration System** is a full-stack commercial property management SaaS web application built with **Angular**, **Spring Boot**, and **MySQL**. It provides property managers and operations teams with a centralized platform to manage multi-type properties, rental unit inventories, tenant directories, lease lifecycles, and maintenance workflows.

## 2. Problem Statement
Managing rental portfolios manually using spreadsheets or disconnected tools leads to double-booked units, missed lease expirations, inconsistent occupancy tracking, and delayed maintenance resolution. A unified, rule-enforced web platform is needed to guarantee data integrity across properties, units, tenants, leases, and maintenance tickets.

## 3. Project Objectives
- Centralize CRUD operations for Properties, Rental Units, Tenants, Leases, and Maintenance Requests in a persistent MySQL database.
- Enforce strict backend business rules: overlapping lease prevention (HTTP `409 Conflict`), automatic unit occupancy synchronization, and ordered maintenance status transitions.
- Deliver a responsive, commercial-grade Angular dashboard with live charts, KPI cards, search, filtering, and validation.

## 4. Features
- **Live Dashboard**: 8 KPI summary cards, 4 interactive Chart.js visualizations (Doughnut, Bar, Pie, Bar), and tables for recent leases, expiring leases, and recent maintenance requests.
- **Property Management**: Create, edit, view, search, filter by property type, activate/deactivate, and safely delete properties.
- **Rental Unit Management**: Manage units with property-name display, occupancy filtering, and automatic synchronization with active leases.
- **Tenant Directory**: Register/edit tenants with phone/email validation, view complete lease & maintenance history, and deactivate tenants with historical records.
- **Lease Management**: Create, edit, renew, and terminate leases; filter available vacant units by property; enforce server-side overlap detection.
- **Maintenance Request Management**: Submit and track work orders through `OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED` with priority/status badges and resolution notes.
- **Reports & Settings**: Portfolio occupancy rate, active rent roll, maintenance breakdown, and live API connectivity diagnostics.

## 5. Technology Stack
- **Frontend**: Angular 19, TypeScript, HTML5, CSS3, Bootstrap 5, Bootstrap Icons, Chart.js, Angular Router, Reactive Forms, HttpClient
- **Backend**: Java 21, Spring Boot 3.4.1, Spring Web, Spring Data JPA, Hibernate, Spring Boot Validation, Maven
- **Database**: MySQL 8.0 (InnoDB storage engine)

## 6. System Architecture
```
Angular SPA (http://localhost:4200)
   │  HttpClient (REST / JSON)
   ▼
Spring Boot REST API (http://localhost:8080/api)
   ├── controller/   (HTTP endpoints & Bean Validation)
   ├── service/      (Business rules, overlap check, occupancy sync)
   ├── repository/   (Spring Data JPA & custom JPQL queries)
   ├── entity/       (JPA entities mapped to MySQL tables)
   ├── dto/          (Request & response DTOs)
   ├── exception/    (@RestControllerAdvice global error handler)
   └── config/       (CORS configuration)
   │  JDBC / Hibernate
   ▼
MySQL 8.0 (property_rental_db)
```

## 7. Database Design
The schema (`database/schema.sql`) uses InnoDB with five core tables:
- `properties`
- `rental_units`
- `tenants`
- `leases`
- `maintenance_requests`

## 8. ER Diagram
See [documentation/ER-diagram.md](documentation/ER-diagram.md) for the complete Mermaid ER diagram, primary/foreign keys, and cardinalities.

## 9. Project Folder Structure
```
Property-Rental-Management-System/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/propertymanagement/
│       │   ├── config/
│       │   ├── controller/
│       │   ├── dto/
│       │   ├── entity/
│       │   ├── exception/
│       │   ├── repository/
│       │   ├── service/
│       │   └── PropertyRentalApplication.java
│       └── resources/
│           └── application.properties
├── frontend/
│   ├── package.json
│   └── src/
│       ├── environments/
│       └── app/
│           ├── models/
│           ├── services/
│           ├── shared/
│           └── pages/
├── database/
│   ├── schema.sql
│   └── sample-data.sql
├── documentation/
│   ├── ER-diagram.md
│   ├── API-documentation.md
│   ├── project-documentation.md
│   └── postman_collection.json
└── README.md
```

## 10. MySQL Configuration
1. Ensure MySQL 8.0 Server is running.
2. Execute `database/schema.sql` and `database/sample-data.sql` in MySQL Workbench or CLI:
   ```sql
   SOURCE database/schema.sql;
   SOURCE database/sample-data.sql;
   ```
3. Set environment variables before starting the backend (never commit credentials):
   ```powershell
   $env:DB_USERNAME="root"
   $env:DB_PASSWORD="your_mysql_password"
   ```

## 11. Backend Setup Instructions
```bash
cd backend
mvn clean compile
mvn spring-boot:run
```
Backend runs at `http://localhost:8080`.

## 12. Frontend Setup Instructions
```bash
cd frontend
npm install
npx ng serve
```
Frontend runs at `http://localhost:4200`.

## 13. REST API Endpoint Documentation
See [documentation/API-documentation.md](documentation/API-documentation.md) and import [documentation/postman_collection.json](documentation/postman_collection.json) into Postman.

## 14. Instructions to Run the Complete Project
1. Initialize MySQL using `database/schema.sql` and `database/sample-data.sql`.
2. Start Spring Boot (`mvn spring-boot:run`) with `DB_USERNAME` and `DB_PASSWORD` set.
3. Start Angular (`npx ng serve`) and open `http://localhost:4200` in your browser.

## 15. Testing Instructions
- **Backend & Business Rules**: Import `documentation/postman_collection.json` into Postman or run `curl` / PowerShell `Invoke-RestMethod` checks for CRUD, HTTP `409 Conflict` overlap rejection, unit status sync, and maintenance workflow transitions.
- **Frontend**: Verify all 8 sidebar views, form validation messages, search/filters, modals, and persistence across page refreshes and backend restarts.
