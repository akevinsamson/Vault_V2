package com.vault.backend.dto;

public record CustomerResponse(
        Long id,
        String email,
        String fullName,
        String phoneNumber
) {}
