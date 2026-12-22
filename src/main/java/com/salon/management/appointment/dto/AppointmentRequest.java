package com.salon.management.appointment.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record AppointmentRequest(
        @NotNull Long customerId,
        @NotNull Long staffId,
        @NotNull Long serviceId,
        @NotNull LocalDateTime startsAt,
        @Size(max = 500) String notes) {
}
