package com.propertymanagement.service;

import com.propertymanagement.dto.LeaseRequestDto;
import com.propertymanagement.dto.LeaseResponseDto;
import com.propertymanagement.entity.*;
import com.propertymanagement.exception.BadRequestException;
import com.propertymanagement.exception.BusinessConflictException;
import com.propertymanagement.exception.DuplicateResourceException;
import com.propertymanagement.exception.ResourceNotFoundException;
import com.propertymanagement.repository.LeaseRepository;
import com.propertymanagement.repository.RentalUnitRepository;
import com.propertymanagement.repository.TenantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class LeaseService {

    private final LeaseRepository leaseRepository;
    private final RentalUnitRepository rentalUnitRepository;
    private final TenantRepository tenantRepository;
    private final RentalUnitService rentalUnitService;

    public LeaseService(LeaseRepository leaseRepository,
                        RentalUnitRepository rentalUnitRepository,
                        TenantRepository tenantRepository,
                        RentalUnitService rentalUnitService) {
        this.leaseRepository = leaseRepository;
        this.rentalUnitRepository = rentalUnitRepository;
        this.tenantRepository = tenantRepository;
        this.rentalUnitService = rentalUnitService;
    }

    @Transactional
    public List<LeaseResponseDto> getAll() {
        syncLeaseStatuses();
        return leaseRepository.findAllWithDetails().stream()
                .map(LeaseService::toResponseDto)
                .toList();
    }

    @Transactional
    public LeaseResponseDto getById(Long id) {
        syncLeaseStatuses();
        Lease lease = leaseRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lease not found with id: " + id));
        return toResponseDto(lease);
    }

    @Transactional
    public LeaseResponseDto create(LeaseRequestDto dto) {
        validateLeaseDatesAndAmounts(dto);

        String leaseNumber = dto.getLeaseNumber().trim().toUpperCase();
        if (leaseRepository.existsByLeaseNumberIgnoreCase(leaseNumber)) {
            throw new DuplicateResourceException("Lease number already exists: " + leaseNumber);
        }

        RentalUnit unit = rentalUnitRepository.findByIdWithProperty(dto.getUnitId())
                .orElseThrow(() -> new ResourceNotFoundException("Rental unit not found with id: " + dto.getUnitId()));

        Tenant tenant = tenantRepository.findById(dto.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with id: " + dto.getTenantId()));

        if (dto.getLeaseStatus() == LeaseStatus.ACTIVE && unit.getUnitStatus() == UnitStatus.UNDER_MAINTENANCE) {
            throw new BusinessConflictException(
                    "Cannot create an ACTIVE lease for unit " + unit.getUnitNumber() + " while it is UNDER_MAINTENANCE.");
        }

        checkOverlappingLeases(unit.getUnitId(), dto.getStartDate(), dto.getEndDate(), dto.getLeaseStatus(), null);

        Lease lease = new Lease();
        lease.setLeaseNumber(leaseNumber);
        lease.setRentalUnit(unit);
        lease.setTenant(tenant);
        lease.setStartDate(dto.getStartDate());
        lease.setEndDate(dto.getEndDate());
        lease.setMonthlyRent(dto.getMonthlyRent());
        lease.setDepositAmount(dto.getDepositAmount());
        lease.setLeaseStatus(dto.getLeaseStatus());

        Lease saved = leaseRepository.save(lease);
        rentalUnitService.recalculateUnitStatus(unit);
        return toResponseDto(saved);
    }

    @Transactional
    public LeaseResponseDto update(Long id, LeaseRequestDto dto) {
        validateLeaseDatesAndAmounts(dto);

        Lease existing = leaseRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lease not found with id: " + id));

        String leaseNumber = dto.getLeaseNumber().trim().toUpperCase();
        if (leaseRepository.existsByLeaseNumberIgnoreCaseAndLeaseIdNot(leaseNumber, id)) {
            throw new DuplicateResourceException("Lease number already exists: " + leaseNumber);
        }

        RentalUnit previousUnit = existing.getRentalUnit();
        RentalUnit targetUnit = rentalUnitRepository.findByIdWithProperty(dto.getUnitId())
                .orElseThrow(() -> new ResourceNotFoundException("Rental unit not found with id: " + dto.getUnitId()));

        Tenant tenant = tenantRepository.findById(dto.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with id: " + dto.getTenantId()));

        if (dto.getLeaseStatus() == LeaseStatus.ACTIVE && targetUnit.getUnitStatus() == UnitStatus.UNDER_MAINTENANCE
                && !previousUnit.getUnitId().equals(targetUnit.getUnitId())) {
            throw new BusinessConflictException(
                    "Cannot assign an ACTIVE lease to unit " + targetUnit.getUnitNumber() + " while it is UNDER_MAINTENANCE.");
        }

        checkOverlappingLeases(targetUnit.getUnitId(), dto.getStartDate(), dto.getEndDate(), dto.getLeaseStatus(), id);

        existing.setLeaseNumber(leaseNumber);
        existing.setRentalUnit(targetUnit);
        existing.setTenant(tenant);
        existing.setStartDate(dto.getStartDate());
        existing.setEndDate(dto.getEndDate());
        existing.setMonthlyRent(dto.getMonthlyRent());
        existing.setDepositAmount(dto.getDepositAmount());
        existing.setLeaseStatus(dto.getLeaseStatus());

        Lease saved = leaseRepository.save(existing);
        rentalUnitService.recalculateUnitStatus(targetUnit);
        if (!previousUnit.getUnitId().equals(targetUnit.getUnitId())) {
            rentalUnitService.recalculateUnitStatus(previousUnit);
        }
        return toResponseDto(saved);
    }

    @Transactional
    public void delete(Long id) {
        Lease lease = leaseRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lease not found with id: " + id));

        if (lease.getLeaseStatus() == LeaseStatus.ACTIVE) {
            throw new BusinessConflictException(
                    "Cannot delete an ACTIVE lease (" + lease.getLeaseNumber() + "). Terminate the lease first.");
        }

        RentalUnit unit = lease.getRentalUnit();
        leaseRepository.delete(lease);
        rentalUnitService.recalculateUnitStatus(unit);
    }

    /**
     * Automatically transitions expired ACTIVE leases to EXPIRED and eligible UPCOMING leases to ACTIVE,
     * keeping rental unit occupancy synchronized with actual dates.
     */
    @Transactional
    public void syncLeaseStatuses() {
        LocalDate today = LocalDate.now();

        List<Lease> expiredLeases = leaseRepository.findByLeaseStatusAndEndDateBefore(LeaseStatus.ACTIVE, today);
        for (Lease lease : expiredLeases) {
            lease.setLeaseStatus(LeaseStatus.EXPIRED);
            leaseRepository.save(lease);
            rentalUnitService.recalculateUnitStatus(lease.getRentalUnit());
        }

        List<Lease> dueUpcoming = leaseRepository.findByLeaseStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                LeaseStatus.UPCOMING, today, today);
        for (Lease lease : dueUpcoming) {
            Long unitId = lease.getRentalUnit().getUnitId();
            if (leaseRepository.countByRentalUnitUnitIdAndLeaseStatus(unitId, LeaseStatus.ACTIVE) == 0) {
                lease.setLeaseStatus(LeaseStatus.ACTIVE);
                leaseRepository.save(lease);
                rentalUnitService.recalculateUnitStatus(lease.getRentalUnit());
            }
        }
    }

    private void validateLeaseDatesAndAmounts(LeaseRequestDto dto) {
        if (!dto.getStartDate().isBefore(dto.getEndDate())) {
            throw new BadRequestException("Start date must be strictly before end date.");
        }
        if (dto.getMonthlyRent() == null || dto.getMonthlyRent().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Monthly rent must be greater than zero.");
        }
        if (dto.getDepositAmount() == null || dto.getDepositAmount().compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Deposit amount cannot be negative.");
        }
    }

    private void checkOverlappingLeases(Long unitId, LocalDate startDate, LocalDate endDate,
                                        LeaseStatus targetStatus, Long excludeLeaseId) {
        if (targetStatus != LeaseStatus.ACTIVE && targetStatus != LeaseStatus.UPCOMING) {
            return;
        }
        List<Lease> overlapping = leaseRepository.findOverlappingLeases(unitId, startDate, endDate, excludeLeaseId);
        if (!overlapping.isEmpty()) {
            Lease conflict = overlapping.get(0);
            throw new BusinessConflictException(
                    "Unit already has an overlapping " + conflict.getLeaseStatus() + " lease ("
                            + conflict.getLeaseNumber() + " from " + conflict.getStartDate()
                            + " to " + conflict.getEndDate() + ").");
        }
    }

    public static LeaseResponseDto toResponseDto(Lease lease) {
        LeaseResponseDto dto = new LeaseResponseDto();
        dto.setLeaseId(lease.getLeaseId());
        dto.setLeaseNumber(lease.getLeaseNumber());
        dto.setUnitId(lease.getRentalUnit().getUnitId());
        dto.setUnitNumber(lease.getRentalUnit().getUnitNumber());
        dto.setPropertyId(lease.getRentalUnit().getProperty().getPropertyId());
        dto.setPropertyName(lease.getRentalUnit().getProperty().getPropertyName());
        dto.setTenantId(lease.getTenant().getTenantId());
        dto.setTenantCode(lease.getTenant().getTenantCode());
        dto.setTenantName(lease.getTenant().getFullName());
        dto.setStartDate(lease.getStartDate());
        dto.setEndDate(lease.getEndDate());
        dto.setMonthlyRent(lease.getMonthlyRent());
        dto.setDepositAmount(lease.getDepositAmount());
        dto.setLeaseStatus(lease.getLeaseStatus());
        return dto;
    }
}
