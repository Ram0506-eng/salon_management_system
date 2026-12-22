package com.salon.management.staff.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "staff_members")
public class StaffMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 80)
    private String specialty;

    @Column(length = 180)
    private String email;

    @Column(nullable = false)
    private boolean active = true;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20, columnDefinition = "varchar(20) not null default 'FREE'")
    private StylistAvailability availability = StylistAvailability.FREE;

    private LocalDateTime unavailableUntil;

    @Column(length = 250)
    private String availabilityNote;

    protected StaffMember() {
    }

    public StaffMember(String name, String specialty, String email) {
        this.name = name;
        this.specialty = specialty;
        this.email = email;
    }

    public void updateAvailability(StylistAvailability availability, LocalDateTime until, String note) {
        this.availability = availability;
        this.unavailableUntil = availability == StylistAvailability.FREE ? null : until;
        this.availabilityNote = note;
    }

    public boolean canTakeAppointmentAt(LocalDateTime startsAt) {
        return availability == StylistAvailability.FREE
                || unavailableUntil != null && !startsAt.isBefore(unavailableUntil);
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getSpecialty() { return specialty; }
    public String getEmail() { return email; }
    public boolean isActive() { return active; }
    public StylistAvailability getAvailability() { return availability; }
    public LocalDateTime getUnavailableUntil() { return unavailableUntil; }
    public String getAvailabilityNote() { return availabilityNote; }
}
