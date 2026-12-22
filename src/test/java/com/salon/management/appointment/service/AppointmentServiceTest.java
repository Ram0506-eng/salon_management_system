package com.salon.management.appointment.service;

import com.salon.management.appointment.entity.Appointment;
import com.salon.management.appointment.entity.AppointmentStatus;
import com.salon.management.appointment.dto.AppointmentRequest;
import com.salon.management.appointment.repository.AppointmentRepository;
import com.salon.management.catalog.entity.SalonOffering;
import com.salon.management.catalog.repository.OfferingRepository;
import com.salon.management.customer.entity.Customer;
import com.salon.management.customer.repository.CustomerRepository;
import com.salon.management.security.entity.AccountRole;
import com.salon.management.security.entity.UserAccount;
import com.salon.management.staff.entity.StaffMember;
import com.salon.management.staff.repository.StaffRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {

    @Mock
    private AppointmentRepository appointments;

    @Mock
    private CustomerRepository customers;

    @Mock
    private StaffRepository staff;

    @Mock
    private OfferingRepository offerings;

    @InjectMocks
    private AppointmentService service;

    @Test
    void rejectsAppointmentWhenStylistAlreadyHasOverlappingBooking() {
        LocalDateTime existingStart = LocalDateTime.now().plusDays(1).withHour(10).withMinute(0).withSecond(0).withNano(0);
        Customer customer = new Customer("Mia Thompson", "555-0101", null, null);
        StaffMember stylist = new StaffMember("Isabella Rose", "Hair stylist", null);
        SalonOffering offering = new SalonOffering("Signature haircut", "Hair", new BigDecimal("58.00"), 45, null);
        Appointment existing = new Appointment(customer, stylist, offering, existingStart, null);

        when(customers.findById(1L)).thenReturn(Optional.of(customer));
        when(staff.findByIdForUpdate(2L)).thenReturn(Optional.of(stylist));
        when(offerings.findById(3L)).thenReturn(Optional.of(offering));
        when(appointments.findByStaff_IdAndStatusNot(isNull(), eq(AppointmentStatus.CANCELLED)))
                .thenReturn(List.of(existing));

        AppointmentRequest request = new AppointmentRequest(1L, 2L, 3L, existingStart.plusMinutes(20), null);

        UserAccount admin = new UserAccount("owner@example.com", "hash", "Owner",
                AccountRole.ADMIN, null, null);
        assertThrows(IllegalArgumentException.class, () -> service.create(request, admin));
        verify(appointments, never()).save(any(Appointment.class));
    }
}
