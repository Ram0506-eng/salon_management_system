package com.salon.management.security.dto;

import com.salon.management.security.entity.AccountRole;
import com.salon.management.security.entity.UserAccount;
import com.salon.management.staff.entity.StylistAvailability;

import java.time.LocalDateTime;

public record UserProfile(
        Long id,
        String name,
        String email,
        AccountRole role,
        Long customerId,
        Long staffId,
        StylistAvailability availability,
        LocalDateTime unavailableUntil,
        String availabilityNote) {

    public static UserProfile from(UserAccount account, StylistAvailability availability,
                                   LocalDateTime unavailableUntil, String availabilityNote) {
        return new UserProfile(account.getId(), account.getDisplayName(), account.getEmail(),
                account.getRole(), account.getCustomerId(), account.getStaffId(),
                availability, unavailableUntil, availabilityNote);
    }
}
