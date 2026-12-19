package com.propertymanagement.dto;

import java.util.List;

public class DashboardOccupancyDto {

    private long occupiedUnits;
    private long vacantUnits;
    private long underMaintenanceUnits;
    private List<LabelCountDto> propertiesByType;
    private List<LabelCountDto> leaseStatusDistribution;

    public long getOccupiedUnits() { return occupiedUnits; }
    public void setOccupiedUnits(long occupiedUnits) { this.occupiedUnits = occupiedUnits; }

    public long getVacantUnits() { return vacantUnits; }
    public void setVacantUnits(long vacantUnits) { this.vacantUnits = vacantUnits; }

    public long getUnderMaintenanceUnits() { return underMaintenanceUnits; }
    public void setUnderMaintenanceUnits(long underMaintenanceUnits) { this.underMaintenanceUnits = underMaintenanceUnits; }

    public List<LabelCountDto> getPropertiesByType() { return propertiesByType; }
    public void setPropertiesByType(List<LabelCountDto> propertiesByType) { this.propertiesByType = propertiesByType; }

    public List<LabelCountDto> getLeaseStatusDistribution() { return leaseStatusDistribution; }
    public void setLeaseStatusDistribution(List<LabelCountDto> leaseStatusDistribution) { this.leaseStatusDistribution = leaseStatusDistribution; }
}
