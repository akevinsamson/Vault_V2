package com.vault.backend.controller;

import com.vault.backend.dto.AuthResponse;
import com.vault.backend.dto.CustomerResponse;
import com.vault.backend.model.Customer;
import com.vault.backend.service.AuthService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    public record RegisterRequest(
            @NotBlank(message = "Full name is required.")
            @Size(min = 2, max = 100, message = "Full name must be 2 to 100 characters.")
            String fullName,

            @NotBlank(message = "Email is required.")
            @Email(message = "Enter a valid email address.")
            @Size(max = 254, message = "Email must not exceed 254 characters.")
            String email,

            @NotBlank(message = "Password is required.")
            @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters.")
            String password,

            @NotBlank(message = "Please confirm your password.")
            String confirmPassword,

            @NotBlank(message = "Phone number is required.")
            @Size(max = 32, message = "Phone number must not exceed 32 characters.")
            @Pattern(regexp = "^[+0-9][0-9 ()-]{6,22}$",
                    message = "Enter a valid phone number.")
            String phoneNumber
    ) {
        @AssertTrue(message = "Password and confirmation must match.")
        public boolean isPasswordConfirmed() {
            return password != null && password.equals(confirmPassword);
        }
    }

    public record LoginRequest(
            @NotBlank(message = "Email is required.")
            @Email(message = "Enter a valid email address.")
            String email,

            @NotBlank(message = "Password is required.")
            String password
    ) {}

    @PostMapping("/register")
    public ResponseEntity<CustomerResponse> register(
            @Valid @RequestBody RegisterRequest request) {
        Customer customer = authService.register(
                request.fullName(), request.email(), request.password(),
                request.confirmPassword(), request.phoneNumber());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new CustomerResponse(customer.getId(), customer.getEmail(),
                        customer.getFullName(), customer.getPhoneNumber()));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(
                authService.login(request.email(), request.password()));
    }
}
