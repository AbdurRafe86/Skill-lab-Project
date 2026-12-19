package com.propertymanagement.dto;

import java.util.List;

public class DashboardMaintenanceSummaryDto {

    private List<LabelCountDto> byStatus;
    private List<LabelCountDto> byPriority;
    private List<MaintenanceResponseDto> recentRequests;

    public List<LabelCountDto> getByStatus() { return byStatus; }
    public void setByStatus(List<LabelCountDto> byStatus) { this.byStatus = byStatus; }

    public List<LabelCountDto> getByPriority() { return byPriority; }
    public void setByPriority(List<LabelCountDto> byPriority) { this.byPriority = byPriority; }

    public List<MaintenanceResponseDto> getRecentRequests() { return recentRequests; }
    public void setRecentRequests(List<MaintenanceResponseDto> recentRequests) { this.recentRequests = recentRequests; }
}
