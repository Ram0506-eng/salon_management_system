package com.salon.management.dashboard.dto;

import com.salon.management.appointment.dto.AppointmentResponse;

import java.math.BigDecimal;
import java.util.List;

public record DashboardSummary(
        long appointmentsToday,
        long activeCustomers,
        long activeStaff,
        long lowStockItems,
        BigDecimal revenueToday,
        List<AppointmentResponse> todaySchedule) {
}
