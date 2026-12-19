package com.propertymanagement.repository;

import com.propertymanagement.entity.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TenantRepository extends JpaRepository<Tenant, Long> {

    boolean existsByTenantCodeIgnoreCase(String tenantCode);

    boolean existsByTenantCodeIgnoreCaseAndTenantIdNot(String tenantCode, Long tenantId);
}
