package com.propertymanagement.repository;

import com.propertymanagement.entity.RentalUnit;
import com.propertymanagement.entity.UnitStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface RentalUnitRepository extends JpaRepository<RentalUnit, Long> {

    boolean existsByPropertyPropertyId(Long propertyId);

    boolean existsByPropertyPropertyIdAndUnitNumberIgnoreCase(Long propertyId, String unitNumber);

    boolean existsByPropertyPropertyIdAndUnitNumberIgnoreCaseAndUnitIdNot(Long propertyId, String unitNumber, Long unitId);

    List<RentalUnit> findByPropertyPropertyIdOrderByUnitNumberAsc(Long propertyId);

    long countByUnitStatus(UnitStatus unitStatus);

    @Query("SELECT u FROM RentalUnit u JOIN FETCH u.property ORDER BY u.property.propertyName, u.unitNumber")
    List<RentalUnit> findAllWithProperty();

    @Query("SELECT u FROM RentalUnit u JOIN FETCH u.property WHERE u.unitId = :unitId")
    java.util.Optional<RentalUnit> findByIdWithProperty(Long unitId);
}
