package com.salon.management.inventory.entity;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ProductTest {

    @Test
    void adjustsStockAndReportsLowStock() {
        Product product = new Product("Hand cream", "Nails", 2, 4, new BigDecimal("18.00"));

        product.adjustStock(3);

        assertEquals(5, product.getQuantity());
        assertFalse(product.isLowStock());
    }

    @Test
    void refusesStockAdjustmentBelowZero() {
        Product product = new Product("Hand cream", "Nails", 2, 4, new BigDecimal("18.00"));

        assertThrows(IllegalArgumentException.class, () -> product.adjustStock(-3));
        assertEquals(2, product.getQuantity());
    }
}
