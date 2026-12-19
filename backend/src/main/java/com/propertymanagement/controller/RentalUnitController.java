package com.propertymanagement.controller;

import com.propertymanagement.dto.RentalUnitRequestDto;
import com.propertymanagement.dto.RentalUnitResponseDto;
import com.propertymanagement.service.RentalUnitService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/units")
public class RentalUnitController {

    private final RentalUnitService rentalUnitService;

    public RentalUnitController(RentalUnitService rentalUnitService) {
        this.rentalUnitService = rentalUnitService;
    }

    @GetMapping
    public ResponseEntity<List<RentalUnitResponseDto>> getAll(@RequestParam(required = false) Long propertyId) {
        if (propertyId != null) {
            return ResponseEntity.ok(rentalUnitService.getByProperty(propertyId));
        }
        return ResponseEntity.ok(rentalUnitService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<RentalUnitResponseDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(rentalUnitService.getById(id));
    }

    @PostMapping
    public ResponseEntity<RentalUnitResponseDto> create(@Valid @RequestBody RentalUnitRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(rentalUnitService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RentalUnitResponseDto> update(@PathVariable Long id, @Valid @RequestBody RentalUnitRequestDto dto) {
        return ResponseEntity.ok(rentalUnitService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        rentalUnitService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
