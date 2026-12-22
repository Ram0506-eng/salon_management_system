package com.salon.management.staff.controller;

import com.salon.management.staff.dto.AvailabilityRequest;
import com.salon.management.staff.dto.StaffOption;
import com.salon.management.staff.entity.StaffMember;
import com.salon.management.staff.service.StaffService;
import com.salon.management.security.entity.UserAccount;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/staff")
public class StaffController {

    private final StaffService service;

    public StaffController(StaffService service) {
        this.service = service;
    }

    @GetMapping
    public List<StaffMember> findAll() {
        return service.findAll();
    }

    @GetMapping("/available")
    public List<StaffOption> findAvailable(
            @RequestParam Long serviceId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startsAt) {
        return service.findAvailable(serviceId, startsAt).stream().map(StaffOption::from).toList();
    }

    @GetMapping("/me")
    public StaffMember myProfile(@AuthenticationPrincipal UserAccount account) {
        return service.findById(account.getStaffId());
    }

    @PatchMapping("/me/availability")
    public StaffMember updateAvailability(@AuthenticationPrincipal UserAccount account,
                                          @Valid @RequestBody AvailabilityRequest request) {
        return service.updateAvailability(account.getStaffId(), request);
    }
}
