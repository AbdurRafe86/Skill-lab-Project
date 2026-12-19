package com.propertymanagement.repository;

import com.propertymanagement.entity.Lease;
import com.propertymanagement.entity.LeaseStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface LeaseRepository extends JpaRepository<Lease, Long> {

    boolean existsByLeaseNumberIgnoreCase(String leaseNumber);

    boolean existsByLeaseNumberIgnoreCaseAndLeaseIdNot(String leaseNumber, Long leaseId);

    boolean existsByRentalUnitUnitId(Long unitId);

    boolean existsByTenantTenantId(Long tenantId);

    long countByLeaseStatus(LeaseStatus leaseStatus);

    long countByRentalUnitUnitIdAndLeaseStatus(Long unitId, LeaseStatus leaseStatus);

    @Query("SELECT l FROM Lease l JOIN FETCH l.rentalUnit u JOIN FETCH u.property JOIN FETCH l.tenant ORDER BY l.leaseId DESC")
    List<Lease> findAllWithDetails();

    @Query("SELECT l FROM Lease l JOIN FETCH l.rentalUnit u JOIN FETCH u.property JOIN FETCH l.tenant WHERE l.leaseId = :leaseId")
    Optional<Lease> findByIdWithDetails(@Param("leaseId") Long leaseId);

    @Query("SELECT l FROM Lease l JOIN FETCH l.rentalUnit u JOIN FETCH u.property JOIN FETCH l.tenant WHERE l.tenant.tenantId = :tenantId ORDER BY l.startDate DESC")
    List<Lease> findByTenantIdWithDetails(@Param("tenantId") Long tenantId);

    @Query("SELECT l FROM Lease l JOIN FETCH l.rentalUnit u JOIN FETCH u.property JOIN FETCH l.tenant " +
           "WHERE l.leaseStatus = :status AND l.endDate BETWEEN :start AND :end ORDER BY l.endDate ASC")
    List<Lease> findExpiringLeases(@Param("status") LeaseStatus status,
                                   @Param("start") LocalDate start,
                                   @Param("end") LocalDate end);

    List<Lease> findByLeaseStatusAndEndDateBefore(LeaseStatus status, LocalDate date);

    List<Lease> findByLeaseStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            LeaseStatus status, LocalDate todayForStart, LocalDate todayForEnd);

    /**
     * Checks for overlapping ACTIVE or UPCOMING leases on the same unit.
     * Two date ranges [startA, endA] and [startB, endB] overlap when startA <= endB AND endA >= startB.
     */
    @Query("SELECT l FROM Lease l WHERE l.rentalUnit.unitId = :unitId " +
           "AND l.leaseStatus IN (com.propertymanagement.entity.LeaseStatus.ACTIVE, com.propertymanagement.entity.LeaseStatus.UPCOMING) " +
           "AND l.startDate <= :endDate AND l.endDate >= :startDate " +
           "AND (:excludeLeaseId IS NULL OR l.leaseId <> :excludeLeaseId)")
    List<Lease> findOverlappingLeases(@Param("unitId") Long unitId,
                                      @Param("startDate") LocalDate startDate,
                                      @Param("endDate") LocalDate endDate,
                                      @Param("excludeLeaseId") Long excludeLeaseId);

    @Query("SELECT l.leaseStatus, COUNT(l) FROM Lease l GROUP BY l.leaseStatus")
    List<Object[]> countLeasesByStatus();
}
