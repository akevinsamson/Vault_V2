package com.vault.backend.dto;

public record AuthResponse(
        String accessToken,
        String tokenType,
        long expiresInSeconds,
        CustomerResponse customer
) {}
