package com.propertymanagement.service;

import com.propertymanagement.dto.PropertyRequestDto;
import com.propertymanagement.dto.PropertyResponseDto;
import com.propertymanagement.entity.Property;
import com.propertymanagement.entity.RentalUnit;
import com.propertymanagement.entity.UnitStatus;
import com.propertymanagement.exception.BusinessConflictException;
import com.propertymanagement.exception.DuplicateResourceException;
import com.propertymanagement.exception.ResourceNotFoundException;
import com.propertymanagement.repository.PropertyRepository;
import com.propertymanagement.repository.RentalUnitRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final RentalUnitRepository rentalUnitRepository;

    public PropertyService(PropertyRepository propertyRepository, RentalUnitRepository rentalUnitRepository) {
        this.propertyRepository = propertyRepository;
        this.rentalUnitRepository = rentalUnitRepository;
    }

    @Transactional(readOnly = true)
    public List<PropertyResponseDto> getAll() {
        return propertyRepository.findAll().stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public PropertyResponseDto getById(Long id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + id));
        return toResponseDto(property);
    }

    @Transactional
    public PropertyResponseDto create(PropertyRequestDto dto) {
        String code = dto.getPropertyCode().trim();
        if (propertyRepository.existsByPropertyCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Property code already exists: " + code);
        }

        Property property = new Property();
        applyDto(property, dto);
        return toResponseDto(propertyRepository.save(property));
    }

    @Transactional
    public PropertyResponseDto update(Long id, PropertyRequestDto dto) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + id));

        String code = dto.getPropertyCode().trim();
        if (propertyRepository.existsByPropertyCodeIgnoreCaseAndPropertyIdNot(code, id)) {
            throw new DuplicateResourceException("Property code already exists: " + code);
        }

        applyDto(property, dto);
        return toResponseDto(propertyRepository.save(property));
    }

    @Transactional
    public void delete(Long id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + id));

        if (rentalUnitRepository.existsByPropertyPropertyId(id)) {
            throw new BusinessConflictException(
                    "Cannot delete property '" + property.getPropertyName() + "' because it has associated rental units. Deactivate it instead.");
        }

        propertyRepository.delete(property);
    }

    private void applyDto(Property property, PropertyRequestDto dto) {
        property.setPropertyCode(dto.getPropertyCode().trim().toUpperCase());
        property.setPropertyName(dto.getPropertyName().trim());
        property.setPropertyType(dto.getPropertyType().trim());
        property.setAddress(dto.getAddress().trim());
        property.setCity(dto.getCity().trim());
        property.setManagerName(dto.getManagerName().trim());
        property.setActive(dto.getActive() != null ? dto.getActive() : Boolean.TRUE);
    }

    private PropertyResponseDto toResponseDto(Property property) {
        PropertyResponseDto dto = new PropertyResponseDto();
        dto.setPropertyId(property.getPropertyId());
        dto.setPropertyCode(property.getPropertyCode());
        dto.setPropertyName(property.getPropertyName());
        dto.setPropertyType(property.getPropertyType());
        dto.setAddress(property.getAddress());
        dto.setCity(property.getCity());
        dto.setManagerName(property.getManagerName());
        dto.setActive(property.getActive());

        List<RentalUnit> units = rentalUnitRepository.findByPropertyPropertyIdOrderByUnitNumberAsc(property.getPropertyId());
        dto.setTotalUnits(units.size());
        dto.setOccupiedUnits(units.stream().filter(u -> u.getUnitStatus() == UnitStatus.OCCUPIED).count());
        return dto;
    }
}
