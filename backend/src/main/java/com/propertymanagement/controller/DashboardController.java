package com.propertymanagement.controller;

import com.propertymanagement.dto.DashboardMaintenanceSummaryDto;
import com.propertymanagement.dto.DashboardOccupancyDto;
import com.propertymanagement.dto.DashboardSummaryDto;
import com.propertymanagement.dto.LeaseResponseDto;
import com.propertymanagement.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryDto> getSummary() {
        return ResponseEntity.ok(dashboardService.getSummary());
    }

    @GetMapping("/occupancy")
    public ResponseEntity<DashboardOccupancyDto> getOccupancy() {
        return ResponseEntity.ok(dashboardService.getOccupancy());
    }

    @GetMapping("/expiring-leases")
    public ResponseEntity<List<LeaseResponseDto>> getExpiringLeases(@RequestParam(defaultValue = "45") int days) {
        return ResponseEntity.ok(dashboardService.getExpiringLeases(days));
    }

    @GetMapping("/maintenance-summary")
    public ResponseEntity<DashboardMaintenanceSummaryDto> getMaintenanceSummary() {
        return ResponseEntity.ok(dashboardService.getMaintenanceSummary());
    }
}
