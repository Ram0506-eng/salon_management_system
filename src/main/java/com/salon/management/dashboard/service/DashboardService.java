package com.salon.management.dashboard.service;

import com.salon.management.appointment.dto.AppointmentResponse;
import com.salon.management.appointment.entity.Appointment;
import com.salon.management.appointment.entity.AppointmentStatus;
import com.salon.management.appointment.repository.AppointmentRepository;
import com.salon.management.catalog.repository.OfferingRepository;
import com.salon.management.customer.repository.CustomerRepository;
import com.salon.management.dashboard.dto.DashboardSummary;
import com.salon.management.inventory.repository.ProductRepository;
import com.salon.management.staff.repository.StaffRepository;
import com.salon.management.security.entity.AccountRole;
import com.salon.management.security.entity.UserAccount;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class DashboardService {

    private final AppointmentRepository appointments;
    private final CustomerRepository customers;
    private final StaffRepository staff;
    private final OfferingRepository offerings;
    private final ProductRepository products;

    public DashboardService(AppointmentRepository appointments, CustomerRepository customers,
                            StaffRepository staff, OfferingRepository offerings, ProductRepository products) {
        this.appointments = appointments;
        this.customers = customers;
        this.staff = staff;
        this.offerings = offerings;
        this.products = products;
    }

    @Transactional(readOnly = true)
    public DashboardSummary getSummary(UserAccount account) {
        LocalDate today = LocalDate.now();
        List<Appointment> todaysAppointments = appointments.findByStartsAtBetweenOrderByStartsAtAsc(
                today.atStartOfDay(), today.plusDays(1).atStartOfDay());
        if (account.getRole() == AccountRole.STYLIST) {
            todaysAppointments = todaysAppointments.stream()
                    .filter(appointment -> appointment.getStaff().getId().equals(account.getStaffId()))
                    .toList();
        } else if (account.getRole() == AccountRole.CLIENT) {
            todaysAppointments = todaysAppointments.stream()
                    .filter(appointment -> appointment.getCustomer().getId().equals(account.getCustomerId()))
                    .toList();
        }
        List<AppointmentResponse> schedule = todaysAppointments.stream()
                .map(AppointmentResponse::from)
                .toList();
        BigDecimal revenue = todaysAppointments.stream()
                .filter(appointment -> appointment.getStatus() == AppointmentStatus.COMPLETED)
                .map(appointment -> appointment.getOffering().getPrice())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        boolean admin = account.getRole() == AccountRole.ADMIN;
        long customerCount = admin ? customers.count()
                : account.getRole() == AccountRole.CLIENT ? 1
                : todaysAppointments.stream().map(appointment -> appointment.getCustomer().getId()).distinct().count();
        long staffCount = admin ? staff.findByActiveTrueOrderByNameAsc().size()
                : account.getRole() == AccountRole.STYLIST ? 1 : 0;
        long lowStockCount = admin
                ? products.findAllByOrderByNameAsc().stream().filter(product -> product.isLowStock()).count()
                : 0;

        return new DashboardSummary(
                todaysAppointments.size(),
                customerCount,
                staffCount,
                lowStockCount,
                account.getRole() == AccountRole.CLIENT ? BigDecimal.ZERO : revenue,
                schedule);
    }
}
