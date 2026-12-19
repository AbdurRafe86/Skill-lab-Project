package com.propertymanagement.repository;

import com.propertymanagement.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, Long> {

    boolean existsByPropertyCodeIgnoreCase(String propertyCode);

    boolean existsByPropertyCodeIgnoreCaseAndPropertyIdNot(String propertyCode, Long propertyId);

    @Query("SELECT p.propertyType, COUNT(p) FROM Property p GROUP BY p.propertyType ORDER BY p.propertyType")
    List<Object[]> countPropertiesByType();
}
