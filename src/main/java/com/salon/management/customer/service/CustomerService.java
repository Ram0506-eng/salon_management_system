package com.salon.management.customer.service;

import com.salon.management.customer.dto.CustomerRequest;
import com.salon.management.customer.entity.Customer;
import com.salon.management.customer.repository.CustomerRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CustomerService {

    private final CustomerRepository customers;

    public CustomerService(CustomerRepository customers) {
        this.customers = customers;
    }

    @Transactional(readOnly = true)
    public List<Customer> findAll() {
        return customers.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    public Customer create(CustomerRequest request) {
        String phone = request.phone().trim();
        if (customers.existsByPhone(phone)) {
            throw new IllegalArgumentException("A customer with this phone number already exists");
        }
        return customers.save(new Customer(request.name().trim(), phone,
                normalize(request.email()), normalize(request.notes())));
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
