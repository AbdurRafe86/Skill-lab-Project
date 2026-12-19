package com.propertymanagement.service;

import com.propertymanagement.dto.*;
import com.propertymanagement.entity.LeaseStatus;
import com.propertymanagement.entity.MaintenanceStatus;
import com.propertymanagement.entity.UnitStatus;
import com.propertymanagement.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class DashboardService {

    private final PropertyRepository propertyRepository;
    private final RentalUnitRepository rentalUnitRepository;
    private final TenantRepository tenantRepository;
    private final LeaseRepository leaseRepository;
    private final MaintenanceRequestRepository maintenanceRequestRepository;
    private final LeaseService leaseService;

    public DashboardService(PropertyRepository propertyRepository,
                            RentalUnitRepository rentalUnitRepository,
                            TenantRepository tenantRepository,
                            LeaseRepository leaseRepository,
                            MaintenanceRequestRepository maintenanceRequestRepository,
                            LeaseService leaseService) {
        this.propertyRepository = propertyRepository;
        this.rentalUnitRepository = rentalUnitRepository;
        this.tenantRepository = tenantRepository;
        this.leaseRepository = leaseRepository;
        this.maintenanceRequestRepository = maintenanceRequestRepository;
        this.leaseService = leaseService;
    }

    @Transactional
    public DashboardSummaryDto getSummary() {
        leaseService.syncLeaseStatuses();

        LocalDate today = LocalDate.now();
        LocalDate expiringWindowEnd = today.plusDays(45);

        DashboardSummaryDto dto = new DashboardSummaryDto();
        dto.setTotalProperties(propertyRepository.count());
        dto.setTotalRentalUnits(rentalUnitRepository.count());
        dto.setOccupiedUnits(rentalUnitRepository.countByUnitStatus(UnitStatus.OCCUPIED));
        dto.setVacantUnits(rentalUnitRepository.countByUnitStatus(UnitStatus.VACANT));
        dto.setUnderMaintenanceUnits(rentalUnitRepository.countByUnitStatus(UnitStatus.UNDER_MAINTENANCE));
        dto.setActiveLeases(leaseRepository.countByLeaseStatus(LeaseStatus.ACTIVE));
        dto.setExpiringLeases(leaseRepository.findExpiringLeases(LeaseStatus.ACTIVE, today, expiringWindowEnd).size());
        dto.setTotalRegisteredTenants(tenantRepository.count());
        dto.setPendingMaintenanceRequests(maintenanceRequestRepository.countByStatusIn(
                List.of(MaintenanceStatus.OPEN, MaintenanceStatus.ASSIGNED, MaintenanceStatus.IN_PROGRESS)));

        List<LeaseResponseDto> recentLeases = leaseRepository.findAllWithDetails().stream()
                .limit(5)
                .map(LeaseService::toResponseDto)
                .toList();
        dto.setRecentLeases(recentLeases);
        return dto;
    }

    @Transactional
    public DashboardOccupancyDto getOccupancy() {
        leaseService.syncLeaseStatuses();

        DashboardOccupancyDto dto = new DashboardOccupancyDto();
        dto.setOccupiedUnits(rentalUnitRepository.countByUnitStatus(UnitStatus.OCCUPIED));
        dto.setVacantUnits(rentalUnitRepository.countByUnitStatus(UnitStatus.VACANT));
        dto.setUnderMaintenanceUnits(rentalUnitRepository.countByUnitStatus(UnitStatus.UNDER_MAINTENANCE));

        dto.setPropertiesByType(propertyRepository.countPropertiesByType().stream()
                .map(row -> new LabelCountDto(String.valueOf(row[0]), ((Number) row[1]).longValue()))
                .toList());

        dto.setLeaseStatusDistribution(leaseRepository.countLeasesByStatus().stream()
                .map(row -> new LabelCountDto(String.valueOf(row[0]), ((Number) row[1]).longValue()))
                .toList());

        return dto;
    }

    @Transactional
    public List<LeaseResponseDto> getExpiringLeases(int days) {
        leaseService.syncLeaseStatuses();
        LocalDate today = LocalDate.now();
        LocalDate end = today.plusDays(Math.max(days, 1));
        return leaseRepository.findExpiringLeases(LeaseStatus.ACTIVE, today, end).stream()
                .map(LeaseService::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public DashboardMaintenanceSummaryDto getMaintenanceSummary() {
        DashboardMaintenanceSummaryDto dto = new DashboardMaintenanceSummaryDto();

        dto.setByStatus(maintenanceRequestRepository.countByStatusGrouped().stream()
                .map(row -> new LabelCountDto(String.valueOf(row[0]), ((Number) row[1]).longValue()))
                .toList());

        dto.setByPriority(maintenanceRequestRepository.countByPriorityGrouped().stream()
                .map(row -> new LabelCountDto(String.valueOf(row[0]), ((Number) row[1]).longValue()))
                .toList());

        dto.setRecentRequests(maintenanceRequestRepository.findAllWithDetails().stream()
                .limit(5)
                .map(MaintenanceRequestService::toResponseDto)
                .toList());

        return dto;
    }
}
