package com.salon.management.staff.dto;

import com.salon.management.staff.entity.StaffMember;
import com.salon.management.staff.entity.StylistAvailability;

public record StaffOption(Long id, String name, String specialty, StylistAvailability availability) {

    public static StaffOption from(StaffMember stylist) {
        return new StaffOption(stylist.getId(), stylist.getName(), stylist.getSpecialty(), stylist.getAvailability());
    }
}
