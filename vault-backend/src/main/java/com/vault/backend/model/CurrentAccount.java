
package com.vault.backend.model;

import com.vault.backend.exception.BusinessRuleException;

import jakarta.persistence.Entity;

import java.math.BigDecimal;

@Entity
public class CurrentAccount extends Account {

    private static final BigDecimal OVERDRAFT_LIMIT =
            new BigDecimal("10000.00");

    // Required by JPA
    protected CurrentAccount() {
        super();
    }

    // Constructor
    public CurrentAccount(String accountNumber,
                          String holderName,
                          BigDecimal openingBalance) {

        super(accountNumber, holderName, openingBalance);

        if (openingBalance == null ||
            openingBalance.compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessRuleException(
                "Opening balance cannot be negative."
            );
        }
    }

    // Withdrawal operation
    @Override
    public void withdraw(BigDecimal amount) {

        if (amount == null ||
            amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessRuleException(
                "Withdrawal amount must be positive."
            );
        }

        BigDecimal remainingBalance =
                getBalance().subtract(amount);

        if (remainingBalance.compareTo(
                OVERDRAFT_LIMIT.negate()) < 0) {

            throw new BusinessRuleException(
                "Withdrawal would exceed the current account overdraft limit."
            );
        }

        deductBalance(amount);
    }
}
