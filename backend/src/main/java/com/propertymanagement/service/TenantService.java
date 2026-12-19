package com.propertymanagement.service;

import com.propertymanagement.dto.LeaseResponseDto;
import com.propertymanagement.dto.MaintenanceResponseDto;
import com.propertymanagement.dto.TenantRequestDto;
import com.propertymanagement.dto.TenantResponseDto;
import com.propertymanagement.entity.Tenant;
import com.propertymanagement.exception.BusinessConflictException;
import com.propertymanagement.exception.DuplicateResourceException;
import com.propertymanagement.exception.ResourceNotFoundException;
import com.propertymanagement.repository.LeaseRepository;
import com.propertymanagement.repository.MaintenanceRequestRepository;
import com.propertymanagement.repository.TenantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TenantService {

    private final TenantRepository tenantRepository;
    private final LeaseRepository leaseRepository;
    private final MaintenanceRequestRepository maintenanceRequestRepository;

    public TenantService(TenantRepository tenantRepository,
                         LeaseRepository leaseRepository,
                         MaintenanceRequestRepository maintenanceRequestRepository) {
        this.tenantRepository = tenantRepository;
        this.leaseRepository = leaseRepository;
        this.maintenanceRequestRepository = maintenanceRequestRepository;
    }

    @Transactional(readOnly = true)
    public List<TenantResponseDto> getAll() {
        return tenantRepository.findAll().stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public TenantResponseDto getById(Long id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with id: " + id));
        return toResponseDto(tenant);
    }

    @Transactional
    public TenantResponseDto create(TenantRequestDto dto) {
        String code = dto.getTenantCode().trim();
        if (tenantRepository.existsByTenantCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Tenant code already exists: " + code);
        }

        Tenant tenant = new Tenant();
        applyDto(tenant, dto);
        return toResponseDto(tenantRepository.save(tenant));
    }

    @Transactional
    public TenantResponseDto update(Long id, TenantRequestDto dto) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with id: " + id));

        String code = dto.getTenantCode().trim();
        if (tenantRepository.existsByTenantCodeIgnoreCaseAndTenantIdNot(code, id)) {
            throw new DuplicateResourceException("Tenant code already exists: " + code);
        }

        applyDto(tenant, dto);
        return toResponseDto(tenantRepository.save(tenant));
    }

    @Transactional
    public void delete(Long id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with id: " + id));

        if (leaseRepository.existsByTenantTenantId(id) || maintenanceRequestRepository.existsByTenantTenantId(id)) {
            throw new BusinessConflictException(
                    "Cannot delete tenant '" + tenant.getFullName() + "' because they have lease or maintenance history. Deactivate the tenant instead.");
        }

        tenantRepository.delete(tenant);
    }

    @Transactional(readOnly = true)
    public List<LeaseResponseDto> getTenantLeases(Long tenantId) {
        if (!tenantRepository.existsById(tenantId)) {
            throw new ResourceNotFoundException("Tenant not found with id: " + tenantId);
        }
        return leaseRepository.findByTenantIdWithDetails(tenantId).stream()
                .map(LeaseService::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MaintenanceResponseDto> getTenantMaintenanceRequests(Long tenantId) {
        if (!tenantRepository.existsById(tenantId)) {
            throw new ResourceNotFoundException("Tenant not found with id: " + tenantId);
        }
        return maintenanceRequestRepository.findByTenantIdWithDetails(tenantId).stream()
                .map(MaintenanceRequestService::toResponseDto)
                .toList();
    }

    private void applyDto(Tenant tenant, TenantRequestDto dto) {
        tenant.setTenantCode(dto.getTenantCode().trim().toUpperCase());
        tenant.setFullName(dto.getFullName().trim());
        tenant.setPhone(dto.getPhone().trim());
        tenant.setEmail(dto.getEmail().trim());
        tenant.setCurrentAddress(dto.getCurrentAddress().trim());
        tenant.setActive(dto.getActive() != null ? dto.getActive() : Boolean.TRUE);
    }

    private TenantResponseDto toResponseDto(Tenant tenant) {
        TenantResponseDto dto = new TenantResponseDto();
        dto.setTenantId(tenant.getTenantId());
        dto.setTenantCode(tenant.getTenantCode());
        dto.setFullName(tenant.getFullName());
        dto.setPhone(tenant.getPhone());
        dto.setEmail(tenant.getEmail());
        dto.setCurrentAddress(tenant.getCurrentAddress());
        dto.setActive(tenant.getActive());
        return dto;
    }
}
