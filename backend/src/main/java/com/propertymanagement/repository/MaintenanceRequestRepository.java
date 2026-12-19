package com.propertymanagement.repository;

import com.propertymanagement.entity.MaintenanceRequest;
import com.propertymanagement.entity.MaintenanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface MaintenanceRequestRepository extends JpaRepository<MaintenanceRequest, Long> {

    boolean existsByRentalUnitUnitId(Long unitId);

    boolean existsByTenantTenantId(Long tenantId);

    long countByStatusIn(List<MaintenanceStatus> statuses);

    boolean existsByRentalUnitUnitIdAndStatusIn(Long unitId, List<MaintenanceStatus> statuses);

    @Query("SELECT m FROM MaintenanceRequest m JOIN FETCH m.rentalUnit u JOIN FETCH u.property JOIN FETCH m.tenant ORDER BY m.requestDate DESC, m.requestId DESC")
    List<MaintenanceRequest> findAllWithDetails();

    @Query("SELECT m FROM MaintenanceRequest m JOIN FETCH m.rentalUnit u JOIN FETCH u.property JOIN FETCH m.tenant WHERE m.requestId = :requestId")
    Optional<MaintenanceRequest> findByIdWithDetails(@Param("requestId") Long requestId);

    @Query("SELECT m FROM MaintenanceRequest m JOIN FETCH m.rentalUnit u JOIN FETCH u.property JOIN FETCH m.tenant WHERE m.tenant.tenantId = :tenantId ORDER BY m.requestDate DESC")
    List<MaintenanceRequest> findByTenantIdWithDetails(@Param("tenantId") Long tenantId);

    @Query("SELECT m.status, COUNT(m) FROM MaintenanceRequest m GROUP BY m.status")
    List<Object[]> countByStatusGrouped();

    @Query("SELECT m.priority, COUNT(m) FROM MaintenanceRequest m GROUP BY m.priority")
    List<Object[]> countByPriorityGrouped();
}
