package com.salon.management.security.controller;

import com.salon.management.security.dto.CreateStylistRequest;
import com.salon.management.security.dto.UserProfile;
import com.salon.management.security.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/stylists")
public class AdminStylistController {

    private final AuthService authService;

    public AdminStylistController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserProfile create(@Valid @RequestBody CreateStylistRequest request) {
        return authService.createStylist(request);
    }
}
