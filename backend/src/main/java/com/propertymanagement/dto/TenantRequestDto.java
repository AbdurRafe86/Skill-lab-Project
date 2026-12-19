package com.propertymanagement.dto;

import jakarta.validation.constraints.*;

public class TenantRequestDto {

    @NotBlank(message = "Tenant code is required")
    @Size(max = 30, message = "Tenant code must not exceed 30 characters")
    private String tenantCode;

    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 150, message = "Full name must be between 2 and 150 characters")
    private String fullName;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^[+]?[0-9\\s\\-()]{7,20}$", message = "Phone number must be 7 to 20 digits/characters (+, -, spaces, parentheses allowed)")
    private String phone;

    @NotBlank(message = "Email is required")
    @Email(message = "Email must be a valid email address")
    @Size(max = 150, message = "Email must not exceed 150 characters")
    private String email;

    @NotBlank(message = "Current address is required")
    @Size(max = 255, message = "Address must not exceed 255 characters")
    private String currentAddress;

    private Boolean active = Boolean.TRUE;

    public String getTenantCode() { return tenantCode; }
    public void setTenantCode(String tenantCode) { this.tenantCode = tenantCode; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getCurrentAddress() { return currentAddress; }
    public void setCurrentAddress(String currentAddress) { this.currentAddress = currentAddress; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}
