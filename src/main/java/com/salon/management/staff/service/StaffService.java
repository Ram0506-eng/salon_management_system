package com.salon.management.staff.service;

import com.salon.management.staff.dto.AvailabilityRequest;
import com.salon.management.staff.entity.StaffMember;
import com.salon.management.staff.entity.StylistAvailability;
import com.salon.management.staff.repository.StaffRepository;
import com.salon.management.appointment.entity.Appointment;
import com.salon.management.appointment.entity.AppointmentStatus;
import com.salon.management.appointment.repository.AppointmentRepository;
import com.salon.management.catalog.repository.OfferingRepository;
import com.salon.management.common.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class StaffService {

    private final StaffRepository staff;
    private final AppointmentRepository appointments;
    private final OfferingRepository offerings;

    public StaffService(StaffRepository staff, AppointmentRepository appointments, OfferingRepository offerings) {
        this.staff = staff;
        this.appointments = appointments;
        this.offerings = offerings;
    }

    @Transactional(readOnly = true)
    public List<StaffMember> findAll() {
        return staff.findByActiveTrueOrderByNameAsc();
    }

    @Transactional(readOnly = true)
    public List<StaffMember> findAvailable(Long serviceId, LocalDateTime startsAt) {
        if (startsAt.isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Choose a future appointment time");
        }
        var offering = offerings.findById(serviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Service", serviceId));
        if (!offering.isActive()) {
            throw new IllegalArgumentException("This service is not currently bookable");
        }
        LocalDateTime endsAt = startsAt.plusMinutes(offering.getDurationMinutes());
        return staff.findByActiveTrueOrderByNameAsc().stream()
                .filter(stylist -> stylist.canTakeAppointmentAt(startsAt))
                .filter(stylist -> appointments.findByStaff_IdAndStatusNot(
                                stylist.getId(), AppointmentStatus.CANCELLED)
                        .stream()
                        .noneMatch(existing -> overlaps(startsAt, endsAt, existing)))
                .toList();
    }

    public StaffMember updateAvailability(Long staffId, AvailabilityRequest request) {
        StaffMember stylist = staff.findByIdForUpdate(staffId)
                .orElseThrow(() -> new ResourceNotFoundException("Staff member", staffId));
        if (request.availability() != StylistAvailability.FREE
                && request.unavailableUntil() != null
                && !request.unavailableUntil().isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException("Availability end time must be in the future");
        }
        String note = request.note() == null || request.note().isBlank() ? null : request.note().trim();
        stylist.updateAvailability(request.availability(), request.unavailableUntil(), note);
        return stylist;
    }

    @Transactional(readOnly = true)
    public StaffMember findById(Long id) {
        return staff.findById(id).orElseThrow(() -> new ResourceNotFoundException("Staff member", id));
    }

    private boolean overlaps(LocalDateTime startsAt, LocalDateTime endsAt, Appointment existing) {
        LocalDateTime existingEnd = existing.getStartsAt()
                .plusMinutes(existing.getOffering().getDurationMinutes());
        return startsAt.isBefore(existingEnd) && endsAt.isAfter(existing.getStartsAt());
    }
}
