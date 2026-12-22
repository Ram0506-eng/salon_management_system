package com.salon.management.security.service;

import com.salon.management.customer.entity.Customer;
import com.salon.management.customer.repository.CustomerRepository;
import com.salon.management.security.dto.CreateStylistRequest;
import com.salon.management.security.dto.PasswordChangeRequest;
import com.salon.management.security.dto.RegisterRequest;
import com.salon.management.security.dto.UserProfile;
import com.salon.management.security.entity.AccountRole;
import com.salon.management.security.entity.UserAccount;
import com.salon.management.security.repository.UserAccountRepository;
import com.salon.management.staff.entity.StaffMember;
import com.salon.management.staff.entity.StylistAvailability;
import com.salon.management.staff.repository.StaffRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.nio.charset.StandardCharsets;

@Service
@Transactional
public class AuthService {

    private final UserAccountRepository accounts;
    private final CustomerRepository customers;
    private final StaffRepository staff;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserAccountRepository accounts, CustomerRepository customers,
                      StaffRepository staff, PasswordEncoder passwordEncoder) {
        this.accounts = accounts;
        this.customers = customers;
        this.staff = staff;
        this.passwordEncoder = passwordEncoder;
    }

    public UserProfile registerClient(RegisterRequest request) {
        validatePasswordLength(request.password());
        String email = normalizeEmail(request.email());
        String phone = request.phone().trim();
        if (accounts.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("An account with this email already exists");
        }
        if (customers.existsByPhone(phone)) {
            throw new IllegalArgumentException("A client with this phone number already exists");
        }

        Customer customer = customers.save(new Customer(request.name().trim(), phone, email, null));
        UserAccount account = accounts.save(new UserAccount(email, passwordEncoder.encode(request.password()),
                request.name().trim(), AccountRole.CLIENT, customer.getId(), null));
        return profile(account);
    }

    public UserProfile createStylist(CreateStylistRequest request) {
        validatePasswordLength(request.password());
        String email = normalizeEmail(request.email());
        if (accounts.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("An account with this email already exists");
        }

        StaffMember stylist = staff.save(new StaffMember(request.name().trim(), request.specialty().trim(), email));
        UserAccount account = accounts.save(new UserAccount(email, passwordEncoder.encode(request.password()),
                request.name().trim(), AccountRole.STYLIST, null, stylist.getId()));
        return profile(account);
    }

    public void changePassword(UserAccount authenticatedAccount, PasswordChangeRequest request) {
        validatePasswordLength(request.newPassword());
        UserAccount account = accounts.findById(authenticatedAccount.getId())
                .orElseThrow(() -> new IllegalArgumentException("Account was not found"));
        if (!passwordEncoder.matches(request.currentPassword(), account.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }
        account.changePassword(passwordEncoder.encode(request.newPassword()));
    }

    @Transactional(readOnly = true)
    public UserProfile profile(UserAccount account) {
        if (account.getRole() != AccountRole.STYLIST) {
            return UserProfile.from(account, null, null, null);
        }
        StaffMember stylist = staff.findById(account.getStaffId())
                .orElseThrow(() -> new IllegalArgumentException("The stylist profile for this account no longer exists"));
        return UserProfile.from(account, stylist.getAvailability(),
                stylist.getUnavailableUntil(), stylist.getAvailabilityNote());
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private void validatePasswordLength(String password) {
        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalArgumentException("Password must be no more than 72 UTF-8 bytes");
        }
    }
}
