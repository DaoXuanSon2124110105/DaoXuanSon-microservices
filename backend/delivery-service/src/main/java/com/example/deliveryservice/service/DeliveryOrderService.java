package com.example.deliveryservice.service;

import com.example.deliveryservice.dto.StatusUpdateRequest;
import com.example.deliveryservice.dto.DeliveryOrderRequest;
import com.example.deliveryservice.dto.DeliveryOrderResponse;
import com.example.deliveryservice.dto.CustomerResponse;
import com.example.deliveryservice.dto.CreateDeliveryRequest;
import com.example.deliveryservice.client.CustomerClient;
import com.example.deliveryservice.entity.DeliveryOrder;
import com.example.deliveryservice.entity.DeliveryStatus;
import com.example.deliveryservice.entity.TrackingEvent;
import com.example.deliveryservice.exception.BadRequestException;
import com.example.deliveryservice.exception.ResourceNotFoundException;
import com.example.deliveryservice.repository.DeliveryOrderRepository;
import com.example.deliveryservice.repository.TrackingEventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class DeliveryOrderService {

    private final DeliveryOrderRepository repository;
    private final TrackingEventRepository eventRepository;
    private final CustomerClient customerClient;

    public DeliveryOrderService(DeliveryOrderRepository repository,
                                TrackingEventRepository eventRepository,
                                CustomerClient customerClient) {
        this.repository = repository;
        this.eventRepository = eventRepository;
        this.customerClient = customerClient;
    }

    public CustomerResponse getCustomer(Long customerId) {
        return customerClient.getById(customerId);
    }

    /** Creates a shipment from a saved customer profile and server-calculated fee. */
    @Transactional
    public DeliveryOrderResponse placeOrder(CreateDeliveryRequest request) {
        CustomerResponse customer = customerClient.getById(request.customerId());
        DeliveryOrder order = new DeliveryOrder();
        order.setCustomerId(customer.id());
        order.setSenderName(customer.fullName());
        order.setSenderPhone(customer.phone());
        order.setSenderAddress(customer.address());
        order.setReceiverName(request.receiverName());
        order.setReceiverPhone(request.receiverPhone());
        order.setReceiverAddress(request.receiverAddress());
        order.setTotalWeight(request.totalWeight());
        order.setCodAmount(request.codAmount() == null ? BigDecimal.ZERO : request.codAmount());
        // Sample rate for the lab: 20,000 VND base + 5,000 VND per started kilogram.
        BigDecimal billableKg = request.totalWeight().setScale(0, RoundingMode.CEILING);
        order.setShippingFee(new BigDecimal("20000").add(billableKg.multiply(new BigDecimal("5000"))));
        order.setNote(request.note());
        order.setTrackingCode(generateTrackingCode());
        order.setStatus(DeliveryStatus.PENDING);
        DeliveryOrder saved = repository.save(order);
        addEvent(saved, DeliveryStatus.PENDING, customer.address(), "Shipment created for " + customer.fullName());
        return DeliveryOrderResponse.from(saved);
    }

    public List<DeliveryOrderResponse> getAll(DeliveryStatus status) {
        return (status == null ? repository.findAll() : repository.findByStatus(status))
                .stream().map(DeliveryOrderResponse::from).toList();
    }

    public DeliveryOrderResponse getById(Long id) {
        return DeliveryOrderResponse.from(findById(id));
    }

    public DeliveryOrderResponse getByTrackingCode(String trackingCode) {
        return repository.findByTrackingCode(trackingCode).map(DeliveryOrderResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Delivery order not found with tracking code " + trackingCode));
    }

    @Transactional
    public DeliveryOrderResponse create(DeliveryOrderRequest request) {
        DeliveryOrder order = new DeliveryOrder();
        applyRequest(order, request);
        order.setId(null);
        order.setTrackingCode(generateTrackingCode());
        order.setStatus(DeliveryStatus.PENDING);
        if (order.getCodAmount() == null) {
            order.setCodAmount(BigDecimal.ZERO);
        }
        DeliveryOrder saved = repository.save(order);
        addEvent(saved, DeliveryStatus.PENDING, null, "Đơn vận chuyển được tạo");
        return DeliveryOrderResponse.from(saved);
    }

    @Transactional
    public DeliveryOrderResponse update(Long id, DeliveryOrderRequest input) {
        DeliveryOrder existing = findById(id);
        if (existing.getStatus() == DeliveryStatus.DELIVERED
                || existing.getStatus() == DeliveryStatus.CANCELLED) {
            throw new BadRequestException("Order is " + existing.getStatus() + " and can no longer be edited");
        }
        applyRequest(existing, input);
        return DeliveryOrderResponse.from(repository.save(existing));
    }

    /** Cap nhat trang thai don hang va ghi them 1 moc hanh trinh. */
    @Transactional
    public DeliveryOrderResponse updateStatus(Long id, StatusUpdateRequest request) {
        DeliveryOrder order = findById(id);
        DeliveryStatus current = order.getStatus();
        DeliveryStatus next = request.getStatus();

        if (current == DeliveryStatus.DELIVERED || current == DeliveryStatus.CANCELLED) {
            throw new BadRequestException("Order is already " + current + ", status cannot be changed");
        }
        if (next == DeliveryStatus.CANCELLED
                && current != DeliveryStatus.PENDING && current != DeliveryStatus.ASSIGNED) {
            throw new BadRequestException("Order can only be cancelled before the goods are picked up");
        }

        order.setStatus(next);
        DeliveryOrder saved = repository.save(order);
        String description = request.getDescription() != null
                ? request.getDescription() : "Trạng thái đơn hàng: " + next;
        addEvent(saved, next, request.getLocation(), description);
        return DeliveryOrderResponse.from(saved);
    }

    @Transactional
    public void delete(Long id) {
        DeliveryOrder order = findById(id);
        if (order.getStatus() != DeliveryStatus.PENDING && order.getStatus() != DeliveryStatus.CANCELLED) {
            throw new BadRequestException("Only PENDING or CANCELLED orders can be deleted");
        }
        repository.delete(order); // cascade REMOVE: xoa luon items va tracking events
    }

    private DeliveryOrder findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery order not found with id " + id));
    }

    private void applyRequest(DeliveryOrder order, DeliveryOrderRequest request) {
        order.setCustomerId(request.customerId());
        order.setSenderName(request.senderName());
        order.setSenderPhone(request.senderPhone());
        order.setSenderAddress(request.senderAddress());
        order.setReceiverName(request.receiverName());
        order.setReceiverPhone(request.receiverPhone());
        order.setReceiverAddress(request.receiverAddress());
        order.setShippingFee(request.shippingFee());
        order.setCodAmount(request.codAmount() == null ? BigDecimal.ZERO : request.codAmount());
        order.setTotalWeight(request.totalWeight());
        order.setNote(request.note());
    }

    private void addEvent(DeliveryOrder order, DeliveryStatus status, String location, String description) {
        TrackingEvent event = new TrackingEvent();
        event.setDeliveryOrder(order);
        event.setStatus(status);
        event.setLocation(location);
        event.setDescription(description);
        event.setEventTime(LocalDateTime.now());
        eventRepository.save(event);
    }

    private String generateTrackingCode() {
        String code;
        do {
            code = "VC" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyMMddHHmmss"))
                    + ThreadLocalRandom.current().nextInt(1000, 10000);
        } while (repository.existsByTrackingCode(code));
        return code;
    }
}
