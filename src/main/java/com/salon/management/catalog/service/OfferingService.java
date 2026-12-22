package com.salon.management.catalog.service;

import com.salon.management.catalog.dto.OfferingRequest;
import com.salon.management.catalog.entity.SalonOffering;
import com.salon.management.catalog.repository.OfferingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class OfferingService {

    private final OfferingRepository offerings;

    public OfferingService(OfferingRepository offerings) {
        this.offerings = offerings;
    }

    @Transactional(readOnly = true)
    public List<SalonOffering> findAll() {
        return offerings.findByActiveTrueOrderByCategoryAscNameAsc();
    }

    public SalonOffering create(OfferingRequest request) {
        if (offerings.existsByNameIgnoreCase(request.name().trim())) {
            throw new IllegalArgumentException("A service with this name already exists");
        }
        return offerings.save(new SalonOffering(request.name().trim(), request.category().trim(),
                request.price(), request.durationMinutes(), normalize(request.description())));
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
