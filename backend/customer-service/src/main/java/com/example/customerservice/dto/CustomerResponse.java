package com.example.customerservice.dto;

import com.example.customerservice.entity.Customer;

public record CustomerResponse(Long id, String fullName, String phone, String email, String address) {
    public static CustomerResponse from(Customer customer) {
        return new CustomerResponse(customer.getId(), customer.getFullName(), customer.getPhone(),
                customer.getEmail(), customer.getAddress());
    }
}
