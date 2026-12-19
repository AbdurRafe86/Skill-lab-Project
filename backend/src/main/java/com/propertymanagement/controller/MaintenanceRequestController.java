package com.propertymanagement.controller;

import com.propertymanagement.dto.MaintenanceRequestDto;
import com.propertymanagement.dto.MaintenanceResponseDto;
import com.propertymanagement.service.MaintenanceRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/maintenance-requests")
public class MaintenanceRequestController {

    private final MaintenanceRequestService maintenanceRequestService;

    public MaintenanceRequestController(MaintenanceRequestService maintenanceRequestService) {
        this.maintenanceRequestService = maintenanceRequestService;
    }

    @GetMapping
    public ResponseEntity<List<MaintenanceResponseDto>> getAll() {
        return ResponseEntity.ok(maintenanceRequestService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MaintenanceResponseDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(maintenanceRequestService.getById(id));
    }

    @PostMapping
    public ResponseEntity<MaintenanceResponseDto> create(@Valid @RequestBody MaintenanceRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(maintenanceRequestService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MaintenanceResponseDto> update(@PathVariable Long id, @Valid @RequestBody MaintenanceRequestDto dto) {
        return ResponseEntity.ok(maintenanceRequestService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        maintenanceRequestService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
