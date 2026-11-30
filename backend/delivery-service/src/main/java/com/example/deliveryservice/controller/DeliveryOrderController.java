package com.example.deliveryservice.controller;

import com.example.deliveryservice.dto.StatusUpdateRequest;
import com.example.deliveryservice.dto.DeliveryOrderRequest;
import com.example.deliveryservice.dto.DeliveryOrderResponse;
import com.example.deliveryservice.dto.CustomerResponse;
import com.example.deliveryservice.dto.CreateDeliveryRequest;
import com.example.deliveryservice.entity.DeliveryOrder;
import com.example.deliveryservice.entity.DeliveryStatus;
import com.example.deliveryservice.service.DeliveryOrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/delivery-orders")
public class DeliveryOrderController {

    private final DeliveryOrderService service;

    public DeliveryOrderController(DeliveryOrderService service) {
        this.service = service;
    }

    @GetMapping
    public List<DeliveryOrderResponse> getAll(@RequestParam(required = false) DeliveryStatus status) {
        return service.getAll(status);
    }

    @GetMapping("/{id}")
    public DeliveryOrderResponse getById(@PathVariable Long id) {
        return service.getById(id);
    }

    /** Tra cuu van don theo ma. */
    @GetMapping("/tracking/{trackingCode}")
    public DeliveryOrderResponse getByTrackingCode(@PathVariable String trackingCode) {
        return service.getByTrackingCode(trackingCode);
    }

    /** Verify synchronous access to Customer Service through RestClient. */
    @GetMapping("/customer/{customerId}")
    public CustomerResponse getCustomer(@PathVariable Long customerId) {
        return service.getCustomer(customerId);
    }

    /** Customer Service lookup + delivery order persistence in this business workflow. */
    @PostMapping("/place")
    public ResponseEntity<DeliveryOrderResponse> placeOrder(@Valid @RequestBody CreateDeliveryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.placeOrder(request));
    }

    @PostMapping
    public ResponseEntity<DeliveryOrderResponse> create(@Valid @RequestBody DeliveryOrderRequest body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(body));
    }

    @PutMapping("/{id}")
    public DeliveryOrderResponse update(@PathVariable Long id, @Valid @RequestBody DeliveryOrderRequest body) {
        return service.update(id, body);
    }

    @PutMapping("/{id}/status")
    public DeliveryOrderResponse updateStatus(@PathVariable Long id, @Valid @RequestBody StatusUpdateRequest body) {
        return service.updateStatus(id, body);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
