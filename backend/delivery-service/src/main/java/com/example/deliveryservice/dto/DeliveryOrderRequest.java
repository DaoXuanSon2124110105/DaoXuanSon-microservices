package com.example.deliveryservice.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/** Input allowed when a customer creates or edits a delivery order. */
public record DeliveryOrderRequest(
        @NotNull(message = "customerId is required")
        @Positive(message = "customerId must be positive")
        Long customerId,
        @NotBlank(message = "senderName is required") @Size(max = 100) String senderName,
        @NotBlank(message = "senderPhone is required")
        @Pattern(regexp = "^(0|\\+84)[0-9]{9,10}$", message = "senderPhone is invalid") String senderPhone,
        @NotBlank(message = "senderAddress is required") @Size(max = 255) String senderAddress,
        @NotBlank(message = "receiverName is required") @Size(max = 100) String receiverName,
        @NotBlank(message = "receiverPhone is required")
        @Pattern(regexp = "^(0|\\+84)[0-9]{9,10}$", message = "receiverPhone is invalid") String receiverPhone,
        @NotBlank(message = "receiverAddress is required") @Size(max = 255) String receiverAddress,
        @NotNull(message = "shippingFee is required") @DecimalMin(value = "0.0") BigDecimal shippingFee,
        @DecimalMin(value = "0.0") BigDecimal codAmount,
        @DecimalMin(value = "0.0") BigDecimal totalWeight,
        @Size(max = 500) String note
) {}
