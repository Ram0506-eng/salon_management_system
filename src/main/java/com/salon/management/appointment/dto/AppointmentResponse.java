package com.salon.management.appointment.dto;

import com.salon.management.appointment.entity.Appointment;
import com.salon.management.appointment.entity.AppointmentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record AppointmentResponse(
        Long id,
        Long customerId,
        String customerName,
        String customerPhone,
        Long staffId,
        String staffName,
        Long serviceId,
        String serviceName,
        BigDecimal price,
        Integer durationMinutes,
        LocalDateTime startsAt,
        AppointmentStatus status,
        String notes) {

    public static AppointmentResponse from(Appointment appointment) {
        return new AppointmentResponse(
                appointment.getId(),
                appointment.getCustomer().getId(),
                appointment.getCustomer().getName(),
                appointment.getCustomer().getPhone(),
                appointment.getStaff().getId(),
                appointment.getStaff().getName(),
                appointment.getOffering().getId(),
                appointment.getOffering().getName(),
                appointment.getOffering().getPrice(),
                appointment.getOffering().getDurationMinutes(),
                appointment.getStartsAt(),
                appointment.getStatus(),
                appointment.getNotes());
    }
}
