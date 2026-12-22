package com.salon.management.staff.dto;

import com.salon.management.staff.entity.StylistAvailability;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record AvailabilityRequest(
        @NotNull StylistAvailability availability,
        @Future LocalDateTime unavailableUntil,
        @Size(max = 250) String note) {
}
