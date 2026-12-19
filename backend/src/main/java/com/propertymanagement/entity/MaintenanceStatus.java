package com.propertymanagement.entity;

/**
 * Represents the workflow status of a maintenance request.
 * Valid progression: OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED.
 */
public enum MaintenanceStatus {
    OPEN,
    ASSIGNED,
    IN_PROGRESS,
    RESOLVED
}
