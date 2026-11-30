package com.example.customerservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CustomerRequest(
        @NotBlank @Size(max = 100) String fullName,
        @NotBlank @Pattern(regexp = "^(0|\\+84)[0-9]{9,10}$", message = "Phone number is invalid") String phone,
        @Email @Size(max = 120) String email,
        @NotBlank @Size(max = 255) String address
) {}
