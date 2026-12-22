package com.salon.management.appointment.entity;

import com.salon.management.catalog.entity.SalonOffering;
import com.salon.management.customer.entity.Customer;
import com.salon.management.staff.entity.StaffMember;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "appointments")
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "staff_id", nullable = false)
    private StaffMember staff;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "offering_id", nullable = false)
    private SalonOffering offering;

    @Column(nullable = false)
    private LocalDateTime startsAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AppointmentStatus status = AppointmentStatus.BOOKED;

    @Column(length = 500)
    private String notes;

    protected Appointment() {
    }

    public Appointment(Customer customer, StaffMember staff, SalonOffering offering,
                       LocalDateTime startsAt, String notes) {
        this.customer = customer;
        this.staff = staff;
        this.offering = offering;
        this.startsAt = startsAt;
        this.notes = notes;
    }

    public void changeStatus(AppointmentStatus status) {
        this.status = status;
    }

    public Long getId() { return id; }
    public Customer getCustomer() { return customer; }
    public StaffMember getStaff() { return staff; }
    public SalonOffering getOffering() { return offering; }
    public LocalDateTime getStartsAt() { return startsAt; }
    public AppointmentStatus getStatus() { return status; }
    public String getNotes() { return notes; }
}
