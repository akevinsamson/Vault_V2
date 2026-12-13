package com.vault.backend.dto;

import java.math.BigDecimal;

public record AccountResponse(
        String accountNumber,
        String holderName,
        BigDecimal balance,
        String accountType
) {}