package com.salon.management.inventory.repository;

import com.salon.management.inventory.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findAllByOrderByNameAsc();
    boolean existsByNameIgnoreCase(String name);
}
