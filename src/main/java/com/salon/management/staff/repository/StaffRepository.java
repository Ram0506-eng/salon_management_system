package com.salon.management.staff.repository;

import com.salon.management.staff.entity.StaffMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

public interface StaffRepository extends JpaRepository<StaffMember, Long> {

    List<StaffMember> findByActiveTrueOrderByNameAsc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select stylist from StaffMember stylist where stylist.id = :id")
    Optional<StaffMember> findByIdForUpdate(@Param("id") Long id);
}
