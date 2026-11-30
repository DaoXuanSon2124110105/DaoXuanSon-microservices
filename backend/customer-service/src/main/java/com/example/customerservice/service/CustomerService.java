package com.example.customerservice.service;

import com.example.customerservice.dto.CustomerRequest;
import com.example.customerservice.dto.CustomerResponse;
import com.example.customerservice.entity.Customer;
import com.example.customerservice.exception.ResourceNotFoundException;
import com.example.customerservice.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerService {
    private final CustomerRepository repository;
    public CustomerService(CustomerRepository repository) { this.repository = repository; }
    public List<CustomerResponse> getAll() { return repository.findAll().stream().map(CustomerResponse::from).toList(); }
    public CustomerResponse getById(Long id) { return CustomerResponse.from(find(id)); }
    @Transactional public CustomerResponse create(CustomerRequest request) {
        Customer customer = new Customer();
        apply(customer, request);
        return CustomerResponse.from(repository.save(customer));
    }
    @Transactional public CustomerResponse update(Long id, CustomerRequest request) {
        Customer customer = find(id);
        apply(customer, request);
        return CustomerResponse.from(repository.save(customer));
    }
    @Transactional public void delete(Long id) { repository.delete(find(id)); }
    private Customer find(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + id));
    }
    private void apply(Customer customer, CustomerRequest request) {
        customer.setFullName(request.fullName()); customer.setPhone(request.phone());
        customer.setEmail(request.email()); customer.setAddress(request.address());
    }
}
