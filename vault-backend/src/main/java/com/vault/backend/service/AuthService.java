package com.vault.backend.service;

import com.vault.backend.dto.AuthResponse;
import com.vault.backend.dto.CustomerResponse;
import com.vault.backend.exception.ConflictException;
import com.vault.backend.exception.UnauthorizedException;
import com.vault.backend.model.Customer;
import com.vault.backend.repository.CustomerRepository;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class AuthService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(CustomerRepository customerRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtService jwtService) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public Customer register(String fullName, String email, String password,
                             String confirmPassword, String phoneNumber) {
        if (!password.equals(confirmPassword)) {
            throw new IllegalArgumentException("Password and confirmation must match.");
        }

        String normalizedEmail = normalizeEmail(email);
        if (customerRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("An account already uses this email address.");
        }

        Customer customer = new Customer(
                normalizedEmail,
                passwordEncoder.encode(password),
                fullName.strip(),
                phoneNumber == null ? null : phoneNumber.strip()
        );
        customer.activate();
        return customerRepository.save(customer);
    }

    public AuthResponse login(String email, String password) {
        String normalizedEmail = normalizeEmail(email);
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(normalizedEmail, password));
        } catch (AuthenticationException exception) {
            throw new UnauthorizedException("Email address or password is incorrect.");
        }

        String authenticatedEmail = authentication.getName();
        Customer customer = customerRepository.findByEmail(authenticatedEmail)
                .orElseThrow(() -> new UnauthorizedException(
                        "Email address or password is incorrect."));

        return new AuthResponse(
                jwtService.createToken(customer.getEmail()),
                "Bearer",
                jwtService.getExpirationSeconds(),
                toCustomerResponse(customer)
        );
    }

    private CustomerResponse toCustomerResponse(Customer customer) {
        return new CustomerResponse(customer.getId(), customer.getEmail(),
                customer.getFullName(), customer.getPhoneNumber());
    }

    private String normalizeEmail(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }
}
