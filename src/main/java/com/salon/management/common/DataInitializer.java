package com.salon.management.common;

import com.salon.management.appointment.entity.Appointment;
import com.salon.management.appointment.entity.AppointmentStatus;
import com.salon.management.appointment.repository.AppointmentRepository;
import com.salon.management.catalog.entity.SalonOffering;
import com.salon.management.catalog.repository.OfferingRepository;
import com.salon.management.customer.entity.Customer;
import com.salon.management.customer.repository.CustomerRepository;
import com.salon.management.inventory.entity.Product;
import com.salon.management.inventory.repository.ProductRepository;
import com.salon.management.staff.entity.StaffMember;
import com.salon.management.staff.repository.StaffRepository;
import com.salon.management.security.entity.AccountRole;
import com.salon.management.security.entity.UserAccount;
import com.salon.management.security.repository.UserAccountRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedSalonData(CustomerRepository customers,
                                   StaffRepository staff,
                                   OfferingRepository offerings,
                                   ProductRepository products,
                                   AppointmentRepository appointments,
                                   UserAccountRepository accounts,
                                   PasswordEncoder passwordEncoder,
                                   @Value("${salon.admin.email}") String adminEmail,
                                   @Value("${salon.admin.password}") String adminPassword,
                                   @Value("${salon.demo-stylist-password}") String demoStylistPassword) {
        return args -> {
            if (customers.count() == 0) {
                customers.saveAll(List.of(
                        new Customer("Mia Thompson", "555-0101", "mia@example.com", null),
                        new Customer("Olivia Chen", "555-0102", "olivia@example.com", "Prefers afternoon visits"),
                        new Customer("Sophia Patel", "555-0103", null, null),
                        new Customer("Ava Williams", "555-0104", "ava@example.com", null)));
            }
            if (staff.count() == 0) {
                staff.saveAll(List.of(
                        new StaffMember("Isabella Rose", "Hair stylist", "isabella@salon.local"),
                        new StaffMember("Amelia Brooks", "Color specialist", "amelia@salon.local"),
                        new StaffMember("Luna James", "Nail artist", "luna@salon.local"),
                        new StaffMember("Grace Kim", "Skin therapist", "grace@salon.local")));
            }
            if (offerings.count() == 0) {
                offerings.saveAll(List.of(
                        new SalonOffering("Signature haircut", "Hair", new BigDecimal("58.00"), 45, "A tailored cut and finish"),
                        new SalonOffering("Gloss & blowout", "Hair", new BigDecimal("72.00"), 60, "Shine-enhancing gloss with a smooth blowout"),
                        new SalonOffering("Balayage refresh", "Color", new BigDecimal("165.00"), 150, "Hand-painted color with a soft finish"),
                        new SalonOffering("Classic manicure", "Nails", new BigDecimal("42.00"), 45, "Shape, care and your choice of polish"),
                        new SalonOffering("Hydrating facial", "Skin", new BigDecimal("95.00"), 60, "A replenishing facial tailored to your skin"),
                        new SalonOffering("Brow shaping", "Beauty", new BigDecimal("28.00"), 25, "Precision shaping and finishing")));
            }
            if (products.count() == 0) {
                products.saveAll(List.of(
                        new Product("Velvet repair mask", "Hair care", 12, 4, new BigDecimal("32.00")),
                        new Product("Silk finish oil", "Hair care", 8, 3, new BigDecimal("26.00")),
                        new Product("Nourish hand cream", "Nails", 2, 4, new BigDecimal("18.00")),
                        new Product("Daily glow serum", "Skin care", 6, 3, new BigDecimal("44.00")),
                        new Product("Color-safe shampoo", "Hair care", 3, 5, new BigDecimal("24.00"))));
            }
            if (appointments.count() == 0 && customers.count() >= 4
                    && staff.count() >= 3 && offerings.count() >= 3) {
                List<Customer> clientList = customers.findAll();
                List<StaffMember> team = staff.findAll();
                List<SalonOffering> menu = offerings.findAll();
                LocalDateTime first = LocalDate.now().atTime(9, 0);
                Appointment completed = new Appointment(clientList.get(0), team.get(0), menu.get(0), first, null);
                completed.changeStatus(AppointmentStatus.COMPLETED);
                appointments.saveAll(List.of(
                        completed,
                        new Appointment(clientList.get(1), team.get(1), menu.get(2), LocalDateTime.now().plusHours(1), null),
                        new Appointment(clientList.get(2), team.get(2), menu.get(3), LocalDateTime.now().plusHours(2), null)));
            }
            String normalizedAdminEmail = adminEmail.trim().toLowerCase(java.util.Locale.ROOT);
            if (!accounts.existsByEmailIgnoreCase(normalizedAdminEmail)) {
                accounts.save(new UserAccount(normalizedAdminEmail, passwordEncoder.encode(adminPassword),
                        "Studio Administrator", AccountRole.ADMIN, null, null));
            }
            for (StaffMember stylist : staff.findAll()) {
                if (stylist.getEmail() != null && !accounts.existsByEmailIgnoreCase(stylist.getEmail())) {
                    accounts.save(new UserAccount(stylist.getEmail().toLowerCase(java.util.Locale.ROOT),
                            passwordEncoder.encode(demoStylistPassword), stylist.getName(),
                            AccountRole.STYLIST, null, stylist.getId()));
                }
            }
        };
    }
}
