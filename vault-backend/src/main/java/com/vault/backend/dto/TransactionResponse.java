package com.vault.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record TransactionResponse(
        Long id,
        String transactionType,
        BigDecimal amount,
        String accountNumber,
        String relatedAccountNumber,
        LocalDateTime timestamp
) {}
