package com.example.deliveryservice.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/** Client checkout data. Sender details and shipping price are resolved by the backend. */
public record CreateDeliveryRequest(
        @NotNull @Positive Long customerId,
        @NotBlank @Size(max = 100) String receiverName,
        @NotBlank @Pattern(regexp = "^(0|\\+84)[0-9]{9,10}$", message = "receiverPhone is invalid") String receiverPhone,
        @NotBlank @Size(max = 255) String receiverAddress,
        @NotNull @Positive BigDecimal totalWeight,
        @DecimalMin("0.0") BigDecimal codAmount,
        @Size(max = 500) String note
) {}
