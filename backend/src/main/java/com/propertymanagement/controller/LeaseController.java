package com.propertymanagement.controller;

import com.propertymanagement.dto.LeaseRequestDto;
import com.propertymanagement.dto.LeaseResponseDto;
import com.propertymanagement.service.LeaseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leases")
public class LeaseController {

    private final LeaseService leaseService;

    public LeaseController(LeaseService leaseService) {
        this.leaseService = leaseService;
    }

    @GetMapping
    public ResponseEntity<List<LeaseResponseDto>> getAll() {
        return ResponseEntity.ok(leaseService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<LeaseResponseDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(leaseService.getById(id));
    }

    @PostMapping
    public ResponseEntity<LeaseResponseDto> create(@Valid @RequestBody LeaseRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(leaseService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<LeaseResponseDto> update(@PathVariable Long id, @Valid @RequestBody LeaseRequestDto dto) {
        return ResponseEntity.ok(leaseService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        leaseService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
