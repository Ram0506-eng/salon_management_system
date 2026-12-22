package com.salon.management.inventory.controller;

import com.salon.management.inventory.dto.ProductRequest;
import com.salon.management.inventory.dto.StockAdjustmentRequest;
import com.salon.management.inventory.entity.Product;
import com.salon.management.inventory.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService service;

    public ProductController(ProductService service) {
        this.service = service;
    }

    @GetMapping
    public List<Product> findAll() {
        return service.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Product create(@Valid @RequestBody ProductRequest request) {
        return service.create(request);
    }

    @PatchMapping("/{id}/stock")
    public Product adjustStock(@PathVariable Long id, @Valid @RequestBody StockAdjustmentRequest request) {
        return service.adjustStock(id, request.amount());
    }
}
