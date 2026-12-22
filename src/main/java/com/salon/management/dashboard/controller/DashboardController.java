package com.salon.management.dashboard.controller;

import com.salon.management.dashboard.dto.DashboardSummary;
import com.salon.management.dashboard.service.DashboardService;
import com.salon.management.security.entity.UserAccount;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService service;

    public DashboardController(DashboardService service) {
        this.service = service;
    }

    @GetMapping
    public DashboardSummary getSummary(@AuthenticationPrincipal UserAccount account) {
        return service.getSummary(account);
    }
}
