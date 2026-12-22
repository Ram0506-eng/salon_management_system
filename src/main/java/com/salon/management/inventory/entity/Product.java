package com.salon.management.inventory.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 120)
    private String name;

    @Column(nullable = false, length = 60)
    private String category;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false)
    private Integer lowStockAt;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;

    protected Product() {
    }

    public Product(String name, String category, Integer quantity, Integer lowStockAt, BigDecimal unitPrice) {
        this.name = name;
        this.category = category;
        this.quantity = quantity;
        this.lowStockAt = lowStockAt;
        this.unitPrice = unitPrice;
    }

    public void adjustStock(int amount) {
        long adjustedQuantity = (long) quantity + amount;
        if (adjustedQuantity < 0 || adjustedQuantity > Integer.MAX_VALUE) {
            throw new IllegalArgumentException("Stock quantity must remain between 0 and " + Integer.MAX_VALUE);
        }
        quantity = (int) adjustedQuantity;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getCategory() { return category; }
    public Integer getQuantity() { return quantity; }
    public Integer getLowStockAt() { return lowStockAt; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public boolean isLowStock() { return quantity <= lowStockAt; }
}
