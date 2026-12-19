package com.propertymanagement.dto;

import com.propertymanagement.entity.UnitStatus;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class RentalUnitRequestDto {

    @NotNull(message = "Property is required")
    private Long propertyId;

    @NotBlank(message = "Unit number is required")
    @Size(max = 30, message = "Unit number must not exceed 30 characters")
    private String unitNumber;

    @NotNull(message = "Floor is required")
    @Min(value = 0, message = "Floor must be 0 or greater")
    @Max(value = 200, message = "Floor must not exceed 200")
    private Integer floor;

    @NotNull(message = "Number of bedrooms is required")
    @Min(value = 0, message = "Bedrooms cannot be negative")
    @Max(value = 50, message = "Bedrooms must not exceed 50")
    private Integer bedrooms;

    @NotNull(message = "Monthly rent is required")
    @DecimalMin(value = "0.01", message = "Monthly rent must be greater than zero")
    private BigDecimal monthlyRent;

    @NotNull(message = "Unit status is required")
    private UnitStatus unitStatus = UnitStatus.VACANT;

    public Long getPropertyId() { return propertyId; }
    public void setPropertyId(Long propertyId) { this.propertyId = propertyId; }

    public String getUnitNumber() { return unitNumber; }
    public void setUnitNumber(String unitNumber) { this.unitNumber = unitNumber; }

    public Integer getFloor() { return floor; }
    public void setFloor(Integer floor) { this.floor = floor; }

    public Integer getBedrooms() { return bedrooms; }
    public void setBedrooms(Integer bedrooms) { this.bedrooms = bedrooms; }

    public BigDecimal getMonthlyRent() { return monthlyRent; }
    public void setMonthlyRent(BigDecimal monthlyRent) { this.monthlyRent = monthlyRent; }

    public UnitStatus getUnitStatus() { return unitStatus; }
    public void setUnitStatus(UnitStatus unitStatus) { this.unitStatus = unitStatus; }
}
