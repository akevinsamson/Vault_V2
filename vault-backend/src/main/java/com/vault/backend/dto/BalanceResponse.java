package com.vault.backend.dto;

import java.math.BigDecimal;

public record BalanceResponse(
        String accountNumber,
        BigDecimal balance
) {}
