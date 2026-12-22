package com.salon.management.inventory.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ProductRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Size(max = 60) String category,
        @NotNull @Min(0) Integer quantity,
        @NotNull @Min(0) Integer lowStockAt,
        @NotNull @DecimalMin("0.00") BigDecimal unitPrice) {
}
