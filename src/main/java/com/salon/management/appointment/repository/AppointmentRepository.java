package com.salon.management.appointment.repository;

import com.salon.management.appointment.entity.Appointment;
import com.salon.management.appointment.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findAllByOrderByStartsAtAsc();
    List<Appointment> findByStartsAtBetweenOrderByStartsAtAsc(LocalDateTime start, LocalDateTime end);
    List<Appointment> findByStaff_IdAndStatusNot(Long staffId, AppointmentStatus status);
}
