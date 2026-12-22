package com.salon.management.inventory.service;

import com.salon.management.common.exception.ResourceNotFoundException;
import com.salon.management.inventory.dto.ProductRequest;
import com.salon.management.inventory.entity.Product;
import com.salon.management.inventory.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ProductService {

    private final ProductRepository products;

    public ProductService(ProductRepository products) {
        this.products = products;
    }

    @Transactional(readOnly = true)
    public List<Product> findAll() {
        return products.findAllByOrderByNameAsc();
    }

    public Product create(ProductRequest request) {
        if (products.existsByNameIgnoreCase(request.name().trim())) {
            throw new IllegalArgumentException("A product with this name already exists");
        }
        return products.save(new Product(request.name().trim(), request.category().trim(),
                request.quantity(), request.lowStockAt(), request.unitPrice()));
    }

    public Product adjustStock(Long id, int amount) {
        Product product = products.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
        product.adjustStock(amount);
        return product;
    }
}
