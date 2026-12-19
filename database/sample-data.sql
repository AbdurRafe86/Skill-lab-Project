-- ============================================================================
-- Property Rental and Lease Administration System
-- Realistic Sample Data (MySQL 8.x)
-- ============================================================================

USE property_rental_db;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE maintenance_requests;
TRUNCATE TABLE leases;
TRUNCATE TABLE tenants;
TRUNCATE TABLE rental_units;
TRUNCATE TABLE properties;
SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- 1. PROPERTIES (6 properties across all 4 types)
-- ----------------------------------------------------------------------------
INSERT INTO properties (property_id, property_code, property_name, property_type, address, city, manager_name, active) VALUES
(1, 'PROP-101', 'Skyline Heights Apartments', 'Residential Apartment', '450 Harbor View Blvd', 'Seattle', 'Elena Vance', TRUE),
(2, 'PROP-102', 'Metro Commerce Plaza', 'Commercial Building', '1200 Market Street', 'San Francisco', 'Marcus Thorne', TRUE),
(3, 'PROP-103', 'Oakridge Luxury Villas', 'Villa', '88 Cypress Ridge Road', 'Austin', 'Sophia Patel', TRUE),
(4, 'PROP-104', 'Apex Tech Hub', 'Office Space', '310 Innovation Way', 'Boston', 'Daniel Brooks', TRUE),
(5, 'PROP-105', 'Lakeside Residences', 'Residential Apartment', '725 Lakefront Drive', 'Chicago', 'Elena Vance', TRUE),
(6, 'PROP-106', 'Westgate Executive Suites', 'Office Space', '95 Westgate Avenue', 'Denver', 'Marcus Thorne', FALSE);

-- ----------------------------------------------------------------------------
-- 2. RENTAL UNITS (16 units across the properties)
--    Statuses align with active leases: units with ACTIVE leases are OCCUPIED.
-- ----------------------------------------------------------------------------
INSERT INTO rental_units (unit_id, property_id, unit_number, floor, bedrooms, monthly_rent, unit_status) VALUES
-- Skyline Heights Apartments (Property 1)
(1,  1, 'A-101', 1, 2, 2400.00, 'OCCUPIED'),
(2,  1, 'A-102', 1, 1, 1850.00, 'OCCUPIED'),
(3,  1, 'A-201', 2, 2, 2550.00, 'VACANT'),
(4,  1, 'A-202', 2, 3, 3200.00, 'UNDER_MAINTENANCE'),
-- Metro Commerce Plaza (Property 2)
(5,  2, 'C-101', 1, 0, 5500.00, 'OCCUPIED'),
(6,  2, 'C-102', 1, 0, 4800.00, 'VACANT'),
(7,  2, 'C-201', 2, 0, 6200.00, 'OCCUPIED'),
-- Oakridge Luxury Villas (Property 3)
(8,  3, 'V-01',  1, 4, 4900.00, 'OCCUPIED'),
(9,  3, 'V-02',  1, 3, 4100.00, 'VACANT'),
(10, 3, 'V-03',  1, 4, 5200.00, 'OCCUPIED'),
-- Apex Tech Hub (Property 4)
(11, 4, 'O-301', 3, 0, 3900.00, 'OCCUPIED'),
(12, 4, 'O-302', 3, 0, 4200.00, 'VACANT'),
(13, 4, 'O-401', 4, 0, 7500.00, 'OCCUPIED'),
-- Lakeside Residences (Property 5)
(14, 5, 'L-101', 1, 2, 2300.00, 'OCCUPIED'),
(15, 5, 'L-102', 1, 1, 1750.00, 'VACANT'),
(16, 5, 'L-201', 2, 3, 3100.00, 'UNDER_MAINTENANCE');

-- ----------------------------------------------------------------------------
-- 3. TENANTS (11 tenants)
-- ----------------------------------------------------------------------------
INSERT INTO tenants (tenant_id, tenant_code, full_name, phone, email, current_address, active) VALUES
(1,  'TEN-1001', 'Liam Henderson',     '+1-206-555-0142', 'liam.henderson@example.com',    '450 Harbor View Blvd, Apt A-101, Seattle', TRUE),
(2,  'TEN-1002', 'Maya Lin',           '+1-206-555-0198', 'maya.lin@example.com',          '450 Harbor View Blvd, Apt A-102, Seattle', TRUE),
(3,  'TEN-1003', 'Northstar Retail LLC','+1-415-555-0115', 'leasing@northstarretail.com',   '1200 Market Street, Suite C-101, San Francisco', TRUE),
(4,  'TEN-1004', 'BlueWave Consulting', '+1-415-555-0163', 'ops@bluewaveconsult.com',       '1200 Market Street, Suite C-201, San Francisco', TRUE),
(5,  'TEN-1005', 'Oliver Carter',      '+1-512-555-0174', 'oliver.carter@example.com',     '88 Cypress Ridge Road, Villa V-01, Austin', TRUE),
(6,  'TEN-1006', 'Aria Montgomery',    '+1-512-555-0189', 'aria.montgomery@example.com',   '88 Cypress Ridge Road, Villa V-03, Austin', TRUE),
(7,  'TEN-1007', 'Vertex Labs Inc.',   '+1-617-555-0131', 'facilities@vertexlabs.io',      '310 Innovation Way, Suite O-301, Boston', TRUE),
(8,  'TEN-1008', 'CloudScale Systems', '+1-617-555-0155', 'admin@cloudscalesys.com',       '310 Innovation Way, Suite O-401, Boston', TRUE),
(9,  'TEN-1009', 'Noah Alverez',       '+1-312-555-0122', 'noah.alverez@example.com',      '725 Lakefront Drive, Apt L-101, Chicago', TRUE),
(10, 'TEN-1010', 'Chloe Bennett',      '+1-312-555-0190', 'chloe.bennett@example.com',     '210 Maple Ave, Chicago', TRUE),
(11, 'TEN-1011', 'Ethan Gallagher',    '+1-206-555-0104', 'ethan.gallagher@example.com',   '99 Pine Street, Seattle', FALSE);

-- ----------------------------------------------------------------------------
-- 4. LEASES (12 leases: 9 ACTIVE matching the 9 OCCUPIED units, plus EXPIRED,
--    TERMINATED, and UPCOMING leases)
-- ----------------------------------------------------------------------------
INSERT INTO leases (lease_id, lease_number, unit_id, tenant_id, start_date, end_date, monthly_rent, deposit_amount, lease_status) VALUES
-- Active leases (9 total, one per OCCUPIED unit, including some expiring soon)
(1,  'LSE-2026-001', 1,  1,  '2026-01-15', '2027-01-14', 2400.00, 4800.00, 'ACTIVE'),
(2,  'LSE-2026-002', 2,  2,  '2026-02-01', '2027-01-31', 1850.00, 3700.00, 'ACTIVE'),
(3,  'LSE-2026-003', 5,  3,  '2026-03-01', '2027-08-31', 5500.00, 11000.00, 'ACTIVE'),
(4,  'LSE-2026-004', 7,  4,  '2026-04-01', '2027-03-31', 6200.00, 12400.00, 'ACTIVE'),
(5,  'LSE-2026-005', 8,  5,  '2026-01-10', '2027-01-10', 4900.00, 9800.00, 'ACTIVE'),
(6,  'LSE-2026-006', 10, 6,  '2026-05-01', '2027-04-30', 5200.00, 10400.00, 'ACTIVE'),
(7,  'LSE-2026-007', 11, 7,  '2026-06-01', '2027-05-31', 3900.00, 7800.00, 'ACTIVE'),
(8,  'LSE-2026-008', 13, 8,  '2026-07-01', '2028-06-30', 7500.00, 15000.00, 'ACTIVE'),
(9,  'LSE-2026-009', 14, 9,  '2026-08-15', '2027-08-14', 2300.00, 4600.00, 'ACTIVE'),
-- Expired, Terminated, and Upcoming leases
(10, 'LSE-2025-010', 3,  11, '2025-01-01', '2025-12-31', 2500.00, 5000.00, 'EXPIRED'),
(11, 'LSE-2025-011', 6,  10, '2025-06-01', '2026-05-31', 4800.00, 9600.00, 'TERMINATED'),
(12, 'LSE-2027-012', 3,  10, '2027-02-01', '2028-01-31', 2550.00, 5100.00, 'UPCOMING');

-- ----------------------------------------------------------------------------
-- 5. MAINTENANCE REQUESTS (9 requests across all statuses and priorities)
-- ----------------------------------------------------------------------------
INSERT INTO maintenance_requests (request_id, unit_id, tenant_id, request_date, issue_category, description, priority, status, resolution_notes) VALUES
(1, 1,  1,  '2026-12-10', 'Plumbing',        'Kitchen sink drain is leaking slowly under the cabinet.',                 'MEDIUM', 'OPEN',        NULL),
(2, 2,  2,  '2026-12-12', 'Electrical',      'Bathroom exhaust fan switch is intermittent and sparks occasionally.',      'HIGH',   'ASSIGNED',    'Assigned to licensed electrician; visit scheduled for Dec 22.'),
(3, 4,  11, '2026-12-01', 'HVAC',            'Central heating unit not blowing warm air; full compressor check needed.', 'URGENT', 'IN_PROGRESS', 'Replacement valve ordered; technician on-site.'),
(4, 5,  3,  '2026-11-18', 'Doors & Locks',   'Rear emergency exit latch sticks when closing.',                          'HIGH',   'RESOLVED',    'Replaced latch assembly and lubricated hinges.'),
(5, 8,  5,  '2026-12-14', 'Appliances',      'Dishwasher displays E24 drainage error mid-cycle.',                       'LOW',    'OPEN',        NULL),
(6, 11, 7,  '2026-12-05', 'HVAC',            'Conference room thermostat unresponsive.',                                 'MEDIUM', 'IN_PROGRESS', 'Smart thermostat module being replaced.'),
(7, 13, 8,  '2026-11-25', 'Lighting',        'Three LED ceiling panels flickering in main workspace.',                  'LOW',    'RESOLVED',    'Replaced faulty LED drivers.'),
(8, 14, 9,  '2026-12-16', 'Plumbing',        'Low hot water pressure in master bathroom shower.',                       'HIGH',   'ASSIGNED',    'Plumber scheduled to inspect pressure regulator.'),
(9, 16, 10, '2026-12-03', 'Flooring',        'Water damage near balcony door requiring hardwood plank replacement.',     'URGENT', 'IN_PROGRESS', 'Subfloor dried; new planks being installed.');
