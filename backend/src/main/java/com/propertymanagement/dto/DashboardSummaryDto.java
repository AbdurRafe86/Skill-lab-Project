package com.propertymanagement.dto;

import java.util.List;

public class DashboardSummaryDto {

    private long totalProperties;
    private long totalRentalUnits;
    private long occupiedUnits;
    private long vacantUnits;
    private long underMaintenanceUnits;
    private long activeLeases;
    private long expiringLeases;
    private long totalRegisteredTenants;
    private long pendingMaintenanceRequests;
    private List<LeaseResponseDto> recentLeases;

    public long getTotalProperties() { return totalProperties; }
    public void setTotalProperties(long totalProperties) { this.totalProperties = totalProperties; }

    public long getTotalRentalUnits() { return totalRentalUnits; }
    public void setTotalRentalUnits(long totalRentalUnits) { this.totalRentalUnits = totalRentalUnits; }

    public long getOccupiedUnits() { return occupiedUnits; }
    public void setOccupiedUnits(long occupiedUnits) { this.occupiedUnits = occupiedUnits; }

    public long getVacantUnits() { return vacantUnits; }
    public void setVacantUnits(long vacantUnits) { this.vacantUnits = vacantUnits; }

    public long getUnderMaintenanceUnits() { return underMaintenanceUnits; }
    public void setUnderMaintenanceUnits(long underMaintenanceUnits) { this.underMaintenanceUnits = underMaintenanceUnits; }

    public long getActiveLeases() { return activeLeases; }
    public void setActiveLeases(long activeLeases) { this.activeLeases = activeLeases; }

    public long getExpiringLeases() { return expiringLeases; }
    public void setExpiringLeases(long expiringLeases) { this.expiringLeases = expiringLeases; }

    public long getTotalRegisteredTenants() { return totalRegisteredTenants; }
    public void setTotalRegisteredTenants(long totalRegisteredTenants) { this.totalRegisteredTenants = totalRegisteredTenants; }

    public long getPendingMaintenanceRequests() { return pendingMaintenanceRequests; }
    public void setPendingMaintenanceRequests(long pendingMaintenanceRequests) { this.pendingMaintenanceRequests = pendingMaintenanceRequests; }

    public List<LeaseResponseDto> getRecentLeases() { return recentLeases; }
    public void setRecentLeases(List<LeaseResponseDto> recentLeases) { this.recentLeases = recentLeases; }
}
