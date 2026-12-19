package com.propertymanagement.service;

import com.propertymanagement.dto.RentalUnitRequestDto;
import com.propertymanagement.dto.RentalUnitResponseDto;
import com.propertymanagement.entity.LeaseStatus;
import com.propertymanagement.entity.Property;
import com.propertymanagement.entity.RentalUnit;
import com.propertymanagement.entity.UnitStatus;
import com.propertymanagement.exception.BusinessConflictException;
import com.propertymanagement.exception.DuplicateResourceException;
import com.propertymanagement.exception.ResourceNotFoundException;
import com.propertymanagement.repository.LeaseRepository;
import com.propertymanagement.repository.MaintenanceRequestRepository;
import com.propertymanagement.repository.PropertyRepository;
import com.propertymanagement.repository.RentalUnitRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RentalUnitService {

    private final RentalUnitRepository rentalUnitRepository;
    private final PropertyRepository propertyRepository;
    private final LeaseRepository leaseRepository;
    private final MaintenanceRequestRepository maintenanceRequestRepository;

    public RentalUnitService(RentalUnitRepository rentalUnitRepository,
                             PropertyRepository propertyRepository,
                             LeaseRepository leaseRepository,
                             MaintenanceRequestRepository maintenanceRequestRepository) {
        this.rentalUnitRepository = rentalUnitRepository;
        this.propertyRepository = propertyRepository;
        this.leaseRepository = leaseRepository;
        this.maintenanceRequestRepository = maintenanceRequestRepository;
    }

    @Transactional(readOnly = true)
    public List<RentalUnitResponseDto> getAll() {
        return rentalUnitRepository.findAllWithProperty().stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public RentalUnitResponseDto getById(Long id) {
        RentalUnit unit = rentalUnitRepository.findByIdWithProperty(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rental unit not found with id: " + id));
        return toResponseDto(unit);
    }

    @Transactional(readOnly = true)
    public List<RentalUnitResponseDto> getByProperty(Long propertyId) {
        return rentalUnitRepository.findByPropertyPropertyIdOrderByUnitNumberAsc(propertyId).stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Transactional
    public RentalUnitResponseDto create(RentalUnitRequestDto dto) {
        Property property = propertyRepository.findById(dto.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + dto.getPropertyId()));

        String unitNumber = dto.getUnitNumber().trim();
        if (rentalUnitRepository.existsByPropertyPropertyIdAndUnitNumberIgnoreCase(property.getPropertyId(), unitNumber)) {
            throw new DuplicateResourceException("Unit number '" + unitNumber + "' already exists in property " + property.getPropertyName());
        }

        if (dto.getUnitStatus() == UnitStatus.OCCUPIED) {
            throw new BusinessConflictException("A new rental unit cannot be manually set to OCCUPIED without an active lease.");
        }

        RentalUnit unit = new RentalUnit();
        unit.setProperty(property);
        unit.setUnitNumber(unitNumber);
        unit.setFloor(dto.getFloor());
        unit.setBedrooms(dto.getBedrooms());
        unit.setMonthlyRent(dto.getMonthlyRent());
        unit.setUnitStatus(dto.getUnitStatus());

        return toResponseDto(rentalUnitRepository.save(unit));
    }

    @Transactional
    public RentalUnitResponseDto update(Long id, RentalUnitRequestDto dto) {
        RentalUnit unit = rentalUnitRepository.findByIdWithProperty(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rental unit not found with id: " + id));

        Property property = propertyRepository.findById(dto.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + dto.getPropertyId()));

        String unitNumber = dto.getUnitNumber().trim();
        if (rentalUnitRepository.existsByPropertyPropertyIdAndUnitNumberIgnoreCaseAndUnitIdNot(property.getPropertyId(), unitNumber, id)) {
            throw new DuplicateResourceException("Unit number '" + unitNumber + "' already exists in property " + property.getPropertyName());
        }

        boolean hasActiveLease = leaseRepository.countByRentalUnitUnitIdAndLeaseStatus(id, LeaseStatus.ACTIVE) > 0;
        if (hasActiveLease && dto.getUnitStatus() != UnitStatus.OCCUPIED) {
            throw new BusinessConflictException(
                    "Cannot change unit status to " + dto.getUnitStatus() + " because the unit currently has an ACTIVE lease.");
        }
        if (!hasActiveLease && dto.getUnitStatus() == UnitStatus.OCCUPIED) {
            throw new BusinessConflictException(
                    "Cannot manually set unit status to OCCUPIED when there is no ACTIVE lease for this unit.");
        }

        unit.setProperty(property);
        unit.setUnitNumber(unitNumber);
        unit.setFloor(dto.getFloor());
        unit.setBedrooms(dto.getBedrooms());
        unit.setMonthlyRent(dto.getMonthlyRent());
        unit.setUnitStatus(dto.getUnitStatus());

        return toResponseDto(rentalUnitRepository.save(unit));
    }

    @Transactional
    public void delete(Long id) {
        RentalUnit unit = rentalUnitRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rental unit not found with id: " + id));

        if (leaseRepository.existsByRentalUnitUnitId(id) || maintenanceRequestRepository.existsByRentalUnitUnitId(id)) {
            throw new BusinessConflictException(
                    "Cannot delete rental unit '" + unit.getUnitNumber() + "' because it has lease or maintenance history.");
        }

        rentalUnitRepository.delete(unit);
    }

    /**
     * Synchronizes a unit's occupancy status based on its active leases.
     */
    @Transactional
    public void recalculateUnitStatus(RentalUnit unit) {
        boolean hasActiveLease = leaseRepository.countByRentalUnitUnitIdAndLeaseStatus(unit.getUnitId(), LeaseStatus.ACTIVE) > 0;
        if (hasActiveLease) {
            unit.setUnitStatus(UnitStatus.OCCUPIED);
        } else if (unit.getUnitStatus() == UnitStatus.OCCUPIED) {
            unit.setUnitStatus(UnitStatus.VACANT);
        }
        rentalUnitRepository.save(unit);
    }

    private RentalUnitResponseDto toResponseDto(RentalUnit unit) {
        RentalUnitResponseDto dto = new RentalUnitResponseDto();
        dto.setUnitId(unit.getUnitId());
        dto.setPropertyId(unit.getProperty().getPropertyId());
        dto.setPropertyCode(unit.getProperty().getPropertyCode());
        dto.setPropertyName(unit.getProperty().getPropertyName());
        dto.setUnitNumber(unit.getUnitNumber());
        dto.setFloor(unit.getFloor());
        dto.setBedrooms(unit.getBedrooms());
        dto.setMonthlyRent(unit.getMonthlyRent());
        dto.setUnitStatus(unit.getUnitStatus());
        return dto;
    }
}
