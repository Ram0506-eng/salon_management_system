package com.salon.management.appointment.service;

import com.salon.management.appointment.dto.AppointmentRequest;
import com.salon.management.appointment.dto.AppointmentResponse;
import com.salon.management.appointment.entity.Appointment;
import com.salon.management.appointment.entity.AppointmentStatus;
import com.salon.management.appointment.repository.AppointmentRepository;
import com.salon.management.catalog.entity.SalonOffering;
import com.salon.management.catalog.repository.OfferingRepository;
import com.salon.management.common.exception.ResourceNotFoundException;
import com.salon.management.customer.entity.Customer;
import com.salon.management.customer.repository.CustomerRepository;
import com.salon.management.security.entity.AccountRole;
import com.salon.management.security.entity.UserAccount;
import com.salon.management.staff.entity.StaffMember;
import com.salon.management.staff.repository.StaffRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class AppointmentService {

    private final AppointmentRepository appointments;
    private final CustomerRepository customers;
    private final StaffRepository staff;
    private final OfferingRepository offerings;

    public AppointmentService(AppointmentRepository appointments, CustomerRepository customers,
                              StaffRepository staff, OfferingRepository offerings) {
        this.appointments = appointments;
        this.customers = customers;
        this.staff = staff;
        this.offerings = offerings;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> findAll(LocalDate date, UserAccount account) {
        List<Appointment> results = date == null
                ? appointments.findAllByOrderByStartsAtAsc()
                : appointments.findByStartsAtBetweenOrderByStartsAtAsc(date.atStartOfDay(), date.plusDays(1).atStartOfDay());
        return results.stream()
                .filter(appointment -> account.getRole() == AccountRole.ADMIN
                        || account.getRole() == AccountRole.STYLIST
                        && appointment.getStaff().getId().equals(account.getStaffId())
                        || account.getRole() == AccountRole.CLIENT
                        && appointment.getCustomer().getId().equals(account.getCustomerId()))
                .map(AppointmentResponse::from)
                .toList();
    }

    public AppointmentResponse create(AppointmentRequest request, UserAccount account) {
        LocalDateTime startsAt = request.startsAt();
        if (startsAt.isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Appointment must be scheduled in the future");
        }
        Long customerId = account.getRole() == AccountRole.CLIENT
                ? account.getCustomerId()
                : request.customerId();
        if (customerId == null) {
            throw new IllegalArgumentException("Choose a client for this appointment");
        }

        Customer customer = customers.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", customerId));
        StaffMember stylist = staff.findByIdForUpdate(request.staffId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff member", request.staffId()));
        SalonOffering offering = offerings.findById(request.serviceId())
                .orElseThrow(() -> new ResourceNotFoundException("Service", request.serviceId()));
        if (!stylist.isActive() || !offering.isActive() || !stylist.canTakeAppointmentAt(startsAt)) {
            throw new IllegalArgumentException("This stylist is not available at the selected time");
        }

        LocalDateTime requestedEnd = startsAt.plusMinutes(offering.getDurationMinutes());
        boolean overlaps = appointments.findByStaff_IdAndStatusNot(stylist.getId(), AppointmentStatus.CANCELLED)
                .stream()
                .anyMatch(existing -> {
                    LocalDateTime existingEnd = existing.getStartsAt()
                            .plusMinutes(existing.getOffering().getDurationMinutes());
                    return startsAt.isBefore(existingEnd) && requestedEnd.isAfter(existing.getStartsAt());
                });
        if (overlaps) {
            throw new IllegalArgumentException("This stylist already has an appointment during that time");
        }

        String notes = request.notes() == null || request.notes().isBlank() ? null : request.notes().trim();
        return AppointmentResponse.from(appointments.save(new Appointment(customer, stylist, offering, startsAt, notes)));
    }

    public AppointmentResponse updateStatus(Long id, AppointmentStatus status, UserAccount account) {
        Appointment appointment = appointments.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment", id));
        if (account.getRole() == AccountRole.CLIENT
                && (!appointment.getCustomer().getId().equals(account.getCustomerId())
                || status != AppointmentStatus.CANCELLED
                || appointment.getStatus() != AppointmentStatus.BOOKED
                || !appointment.getStartsAt().isAfter(LocalDateTime.now()))) {
            throw new AccessDeniedException("You can only cancel your own future bookings");
        }
        if (account.getRole() == AccountRole.STYLIST
                && !appointment.getStaff().getId().equals(account.getStaffId())) {
            throw new AccessDeniedException("You can only update your own appointments");
        }
        boolean validTransition = (appointment.getStatus() == AppointmentStatus.BOOKED
                && (status == AppointmentStatus.CHECKED_IN || status == AppointmentStatus.CANCELLED))
                || (appointment.getStatus() == AppointmentStatus.CHECKED_IN
                && (status == AppointmentStatus.COMPLETED || status == AppointmentStatus.CANCELLED));
        if (!validTransition) {
            throw new IllegalArgumentException("That appointment status change is not allowed");
        }
        appointment.changeStatus(status);
        return AppointmentResponse.from(appointment);
    }
}
