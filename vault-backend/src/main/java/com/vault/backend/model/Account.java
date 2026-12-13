
package com.vault.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.vault.backend.exception.BusinessRuleException;

import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Inheritance(strategy = InheritanceType.JOINED)
public abstract class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 11)
    private String accountNumber;

    @Column(nullable = false, length = 100)
    private String holderName;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal balance;

    // Prevents concurrent banking requests from silently overwriting balances.
    @Version
    private Long version;

    // Link account to its owner
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    // Default constructor required by JPA
    protected Account() {
    }

    public Account(String accountNumber,
                   String holderName,
                   BigDecimal openingBalance) {

        this.accountNumber = accountNumber;
        this.holderName = holderName;
        this.balance = openingBalance;
    }

    // Deposit operation
    public void deposit(BigDecimal amount) {

        if (amount == null ||
            amount.compareTo(BigDecimal.ZERO) <= 0) {

            throw new BusinessRuleException(
                "Deposit amount must be positive."
            );
        }

        balance = balance.add(amount);
    }

    // Withdrawal rules implemented by child classes
    public abstract void withdraw(BigDecimal amount);

    protected void deductBalance(BigDecimal amount) {
        balance = balance.subtract(amount);
    }

    // Getters
    public Long getId() {
        return id;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getHolderName() {
        return holderName;
    }

    public BigDecimal getBalance() {
        return balance;
    }

    public Customer getCustomer() {
        return customer;
    }

    // Set owner
    public void setCustomer(Customer customer) {
        this.customer = customer;
    }
}
