package com.vault.backend.model;

import java.math.BigDecimal;

import jakarta.persistence.Entity;

import com.vault.backend.exception.BusinessRuleException;

@Entity
public class SavingsAccount extends Account {

    private static final BigDecimal MINIMUM_BALANCE =
            new BigDecimal("1000.00");

    protected SavingsAccount() {
        super();
    }

    public SavingsAccount(String accountNumber,
                          String holderName,
                          BigDecimal openingBalance) {
        super(accountNumber, holderName, openingBalance);

        if (openingBalance == null ||
                openingBalance.compareTo(MINIMUM_BALANCE) < 0) {
            throw new BusinessRuleException(
                    "Savings accounts require an opening balance of at least 1000.00.");
        }
    }

    @Override
    public void withdraw(BigDecimal amount) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessRuleException(
                    "Withdrawal amount must be positive.");
        }

        BigDecimal remainingBalance = getBalance().subtract(amount);
        if (remainingBalance.compareTo(MINIMUM_BALANCE) < 0) {
            throw new BusinessRuleException(
                    "Savings accounts must maintain a minimum balance of 1000.00.");
        }

        deductBalance(amount);
    }
}
