
package com.vault.backend.repository;

import com.vault.backend.model.Account;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AccountRepository
        extends JpaRepository<Account, Long> {

    // Find account using account number
    Optional<Account> findByAccountNumber(String accountNumber);

    // Check whether account number already exists
    boolean existsByAccountNumber(String accountNumber);

    // Find account only if it belongs to the specified customer
    Optional<Account> findByAccountNumberAndCustomer_Email(
            String accountNumber,
            String email
    );
}
