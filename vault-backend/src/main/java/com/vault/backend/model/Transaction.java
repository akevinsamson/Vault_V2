
package com.vault.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "bank_transactions")
public class Transaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 30)
    private String transactionType;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, length = 11)
    private String accountNumber;

    @Column(length = 11)
    private String relatedAccountNumber;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    protected Transaction() {
    }

    public Transaction(String transactionType,
                       BigDecimal amount,
                       String accountNumber) {

        this(transactionType, amount, accountNumber, null);
    }

    public Transaction(String transactionType,
                       BigDecimal amount,
                       String accountNumber,
                       String relatedAccountNumber) {

        this.transactionType = transactionType;
        this.amount = amount;
        this.accountNumber = accountNumber;
        this.relatedAccountNumber = relatedAccountNumber;
        this.timestamp = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getTransactionType() {
        return transactionType;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getRelatedAccountNumber() {
        return relatedAccountNumber;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }
}
