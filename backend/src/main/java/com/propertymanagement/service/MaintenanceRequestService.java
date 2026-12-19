package com.propertymanagement.service;

import com.propertymanagement.dto.MaintenanceRequestDto;
import com.propertymanagement.dto.MaintenanceResponseDto;
import com.propertymanagement.entity.MaintenanceRequest;
import com.propertymanagement.entity.MaintenanceStatus;
import com.propertymanagement.entity.RentalUnit;
import com.propertymanagement.entity.Tenant;
import com.propertymanagement.exception.BusinessConflictException;
import com.propertymanagement.exception.ResourceNotFoundException;
import com.propertymanagement.repository.MaintenanceRequestRepository;
import com.propertymanagement.repository.RentalUnitRepository;
import com.propertymanagement.repository.TenantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class MaintenanceRequestService {

    private static final Map<MaintenanceStatus, Set<MaintenanceStatus>> ALLOWED_TRANSITIONS = Map.of(
            MaintenanceStatus.OPEN, Set.of(MaintenanceStatus.OPEN, MaintenanceStatus.ASSIGNED),
            MaintenanceStatus.ASSIGNED, Set.of(MaintenanceStatus.ASSIGNED, MaintenanceStatus.IN_PROGRESS),
            MaintenanceStatus.IN_PROGRESS, Set.of(MaintenanceStatus.IN_PROGRESS, MaintenanceStatus.RESOLVED),
            MaintenanceStatus.RESOLVED, Set.of(MaintenanceStatus.RESOLVED)
    );

    private final MaintenanceRequestRepository maintenanceRequestRepository;
    private final RentalUnitRepository rentalUnitRepository;
    private final TenantRepository tenantRepository;

    public MaintenanceRequestService(MaintenanceRequestRepository maintenanceRequestRepository,
                                     RentalUnitRepository rentalUnitRepository,
                                     TenantRepository tenantRepository) {
        this.maintenanceRequestRepository = maintenanceRequestRepository;
        this.rentalUnitRepository = rentalUnitRepository;
        this.tenantRepository = tenantRepository;
    }

    @Transactional(readOnly = true)
    public List<MaintenanceResponseDto> getAll() {
        return maintenanceRequestRepository.findAllWithDetails().stream()
                .map(MaintenanceRequestService::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public MaintenanceResponseDto getById(Long id) {
        MaintenanceRequest request = maintenanceRequestRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Maintenance request not found with id: " + id));
        return toResponseDto(request);
    }

    @Transactional
    public MaintenanceResponseDto create(MaintenanceRequestDto dto) {
        RentalUnit unit = rentalUnitRepository.findByIdWithProperty(dto.getUnitId())
                .orElseThrow(() -> new ResourceNotFoundException("Rental unit not found with id: " + dto.getUnitId()));

        Tenant tenant = tenantRepository.findById(dto.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with id: " + dto.getTenantId()));

        MaintenanceStatus initialStatus = dto.getStatus() != null ? dto.getStatus() : MaintenanceStatus.OPEN;
        if (initialStatus != MaintenanceStatus.OPEN) {
            throw new BusinessConflictException("New maintenance requests must start in OPEN status.");
        }

        MaintenanceRequest request = new MaintenanceRequest();
        request.setRentalUnit(unit);
        request.setTenant(tenant);
        request.setRequestDate(dto.getRequestDate());
        request.setIssueCategory(dto.getIssueCategory().trim());
        request.setDescription(dto.getDescription().trim());
        request.setPriority(dto.getPriority());
        request.setStatus(MaintenanceStatus.OPEN);
        request.setResolutionNotes(dto.getResolutionNotes() != null ? dto.getResolutionNotes().trim() : null);

        return toResponseDto(maintenanceRequestRepository.save(request));
    }

    @Transactional
    public MaintenanceResponseDto update(Long id, MaintenanceRequestDto dto) {
        MaintenanceRequest existing = maintenanceRequestRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Maintenance request not found with id: " + id));

        RentalUnit unit = rentalUnitRepository.findByIdWithProperty(dto.getUnitId())
                .orElseThrow(() -> new ResourceNotFoundException("Rental unit not found with id: " + dto.getUnitId()));

        Tenant tenant = tenantRepository.findById(dto.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with id: " + dto.getTenantId()));

        MaintenanceStatus targetStatus = dto.getStatus() != null ? dto.getStatus() : existing.getStatus();
        validateStatusTransition(existing.getStatus(), targetStatus);

        existing.setRentalUnit(unit);
        existing.setTenant(tenant);
        existing.setRequestDate(dto.getRequestDate());
        existing.setIssueCategory(dto.getIssueCategory().trim());
        existing.setDescription(dto.getDescription().trim());
        existing.setPriority(dto.getPriority());
        existing.setStatus(targetStatus);
        existing.setResolutionNotes(dto.getResolutionNotes() != null && !dto.getResolutionNotes().isBlank()
                ? dto.getResolutionNotes().trim()
                : null);

        return toResponseDto(maintenanceRequestRepository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        MaintenanceRequest request = maintenanceRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Maintenance request not found with id: " + id));
        maintenanceRequestRepository.delete(request);
    }

    private void validateStatusTransition(MaintenanceStatus current, MaintenanceStatus target) {
        Set<MaintenanceStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(current, Set.of());
        if (!allowed.contains(target)) {
            throw new BusinessConflictException(
                    "Invalid maintenance status transition from " + current + " to " + target
                            + ". Allowed workflow: OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED.");
        }
    }

    public static MaintenanceResponseDto toResponseDto(MaintenanceRequest request) {
        MaintenanceResponseDto dto = new MaintenanceResponseDto();
        dto.setRequestId(request.getRequestId());
        dto.setUnitId(request.getRentalUnit().getUnitId());
        dto.setUnitNumber(request.getRentalUnit().getUnitNumber());
        dto.setPropertyId(request.getRentalUnit().getProperty().getPropertyId());
        dto.setPropertyName(request.getRentalUnit().getProperty().getPropertyName());
        dto.setTenantId(request.getTenant().getTenantId());
        dto.setTenantName(request.getTenant().getFullName());
        dto.setRequestDate(request.getRequestDate());
        dto.setIssueCategory(request.getIssueCategory());
        dto.setDescription(request.getDescription());
        dto.setPriority(request.getPriority());
        dto.setStatus(request.getStatus());
        dto.setResolutionNotes(request.getResolutionNotes());
        return dto;
    }
}
