package com.salon.management.catalog.repository;

import com.salon.management.catalog.entity.SalonOffering;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OfferingRepository extends JpaRepository<SalonOffering, Long> {

    List<SalonOffering> findByActiveTrueOrderByCategoryAscNameAsc();
    boolean existsByNameIgnoreCase(String name);
}
