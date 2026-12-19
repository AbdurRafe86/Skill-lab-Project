package com.propertymanagement.controller;

import com.propertymanagement.dto.LeaseResponseDto;
import com.propertymanagement.dto.MaintenanceResponseDto;
import com.propertymanagement.dto.TenantRequestDto;
import com.propertymanagement.dto.TenantResponseDto;
import com.propertymanagement.service.TenantService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tenants")
public class TenantController {

    private final TenantService tenantService;

    public TenantController(TenantService tenantService) {
        this.tenantService = tenantService;
    }

    @GetMapping
    public ResponseEntity<List<TenantResponseDto>> getAll() {
        return ResponseEntity.ok(tenantService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TenantResponseDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(tenantService.getById(id));
    }

    @GetMapping("/{id}/leases")
    public ResponseEntity<List<LeaseResponseDto>> getTenantLeases(@PathVariable Long id) {
        return ResponseEntity.ok(tenantService.getTenantLeases(id));
    }

    @GetMapping("/{id}/maintenance-requests")
    public ResponseEntity<List<MaintenanceResponseDto>> getTenantMaintenanceRequests(@PathVariable Long id) {
        return ResponseEntity.ok(tenantService.getTenantMaintenanceRequests(id));
    }

    @PostMapping
    public ResponseEntity<TenantResponseDto> create(@Valid @RequestBody TenantRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(tenantService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TenantResponseDto> update(@PathVariable Long id, @Valid @RequestBody TenantRequestDto dto) {
        return ResponseEntity.ok(tenantService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        tenantService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
