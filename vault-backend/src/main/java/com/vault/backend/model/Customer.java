
package com.vault.backend.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "customers")
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Keep the existing column name so current H2 records remain intact.
    @Column(name = "username", nullable = false, unique = true, length = 30)
    private String legacyUsername;

    // Nullable so older customer records without an email remain readable.
    @Column(unique = true, length = 254)
    private String email;

    // Keep the old column name so existing database files remain usable.
    @JsonIgnore
    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    @Column(nullable = false, length = 100)
    private String fullName;

    @Column(name = "phone_number", length = 32)
    private String phoneNumber;

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean active;

    // One customer can own multiple accounts
    @OneToMany(mappedBy = "customer",
               cascade = CascadeType.ALL)
    private List<Account> accounts = new ArrayList<>();

    // Required by JPA
    protected Customer() {
    }

    public Customer(String email,
                    String passwordHash,
                    String fullName,
                    String phoneNumber) {
        // Keep the required legacy column populated for existing database schemas.
        this.legacyUsername = "legacy_" + UUID.randomUUID()
                .toString().replace("-", "").substring(0, 23);
        this.email = email;
        this.passwordHash = passwordHash;
        this.fullName = fullName;
        this.phoneNumber = phoneNumber;
    }

    // Add an account and establish ownership
    public void addAccount(Account account) {
        accounts.add(account);
        account.setCustomer(this);
    }

    public Long getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    @JsonIgnore
    public String getPasswordHash() {
        return passwordHash;
    }

    public String getFullName() {
        return fullName;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public boolean isActive() {
        return active;
    }

    public void activate() {
        this.active = true;
    }

    @JsonIgnore
    public List<Account> getAccounts() {
        return accounts;
    }
}
