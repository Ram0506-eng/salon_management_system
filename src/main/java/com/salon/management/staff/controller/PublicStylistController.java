package com.salon.management.staff.controller;

import com.salon.management.staff.service.StaffService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/public/stylists")
public class PublicStylistController {

    private final StaffService staffService;

    public PublicStylistController(StaffService staffService) {
        this.staffService = staffService;
    }

    @GetMapping
    public List<PublicStylist> findAll() {
        return staffService.findAll().stream()
                .map(stylist -> new PublicStylist(stylist.getId(), stylist.getName(), stylist.getSpecialty()))
                .toList();
    }

    public record PublicStylist(Long id, String name, String specialty) {
    }
}
