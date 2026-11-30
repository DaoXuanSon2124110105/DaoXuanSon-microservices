package com.example.deliveryservice.dto;

import com.example.deliveryservice.entity.DeliveryOrder;
import com.example.deliveryservice.entity.DeliveryStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** Public representation; internal persistence fields and JPA relationships stay hidden. */
public record DeliveryOrderResponse(
        Long id,
        String trackingCode,
        Long customerId,
        String senderName,
        String senderPhone,
        String senderAddress,
        String receiverName,
        String receiverPhone,
        String receiverAddress,
        BigDecimal shippingFee,
        BigDecimal codAmount,
        BigDecimal totalWeight,
        DeliveryStatus status,
        String note,
        LocalDateTime createdAt
) {
    public static DeliveryOrderResponse from(DeliveryOrder order) {
        return new DeliveryOrderResponse(order.getId(), order.getTrackingCode(), order.getCustomerId(),
                order.getSenderName(), order.getSenderPhone(), order.getSenderAddress(),
                order.getReceiverName(), order.getReceiverPhone(), order.getReceiverAddress(),
                order.getShippingFee(), order.getCodAmount(), order.getTotalWeight(), order.getStatus(),
                order.getNote(), order.getCreatedAt());
    }
}
