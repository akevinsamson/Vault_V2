package com.vault.backend.service;

import com.vault.backend.exception.ResourceNotFoundException;
import com.vault.backend.model.Account;
import com.vault.backend.model.CurrentAccount;
import com.vault.backend.model.Customer;
import com.vault.backend.model.SavingsAccount;
import com.vault.backend.model.Transaction;
import com.vault.backend.repository.AccountRepository;
import com.vault.backend.repository.CustomerRepository;
import com.vault.backend.repository.TransactionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;
import java.util.Locale;

@Service
public class AccountService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final CustomerRepository customerRepository;

    public AccountService(
            AccountRepository accountRepository,
            TransactionRepository transactionRepository,
            CustomerRepository customerRepository) {
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.customerRepository = customerRepository;
    }

    @Transactional(readOnly = true)
    public List<Account> getMyAccounts(String email) {
        // Materialize the lazy account collection before the service transaction closes.
        return findCustomer(email).getAccounts().stream().toList();
    }

    @Transactional(readOnly = true)
    public BigDecimal getBalance(String email, String accountNumber) {
        return findOwnedAccount(email, accountNumber).getBalance();
    }

    @Transactional
    public Account deposit(
            String email,
            String accountNumber,
            BigDecimal amount) {
        Account account = findOwnedAccount(email, accountNumber);
        account.deposit(amount);

        transactionRepository.save(new Transaction(
                "DEPOSIT", amount, accountNumber));
        return accountRepository.save(account);
    }

    @Transactional
    public Account withdraw(
            String email,
            String accountNumber,
            BigDecimal amount) {
        Account account = findOwnedAccount(email, accountNumber);
        account.withdraw(amount);

        transactionRepository.save(new Transaction(
                "WITHDRAWAL", amount, accountNumber));
        return accountRepository.save(account);
    }

    @Transactional
    public void transfer(
            String email,
            String fromAccount,
            String toAccount,
            BigDecimal amount) {
        if (fromAccount == null || toAccount == null ||
                fromAccount.equals(toAccount)) {
            throw new IllegalArgumentException(
                    "Choose two different account numbers for a transfer.");
        }

        Account sender = findOwnedAccount(email, fromAccount);
        Account receiver = accountRepository.findByAccountNumber(toAccount)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Receiver account not found."));

        // Both balance changes and history records commit or roll back together.
        sender.withdraw(amount);
        receiver.deposit(amount);
        accountRepository.save(sender);
        accountRepository.save(receiver);

        transactionRepository.save(new Transaction(
                "TRANSFER_OUT", amount, fromAccount, toAccount));
        transactionRepository.save(new Transaction(
                "TRANSFER_IN", amount, toAccount, fromAccount));
    }

    @Transactional(readOnly = true)
    public List<Transaction> getTransactionHistory(
            String email,
            String accountNumber) {
        findOwnedAccount(email, accountNumber);
        return transactionRepository
                .findByAccountNumberOrderByTimestampDescIdDesc(accountNumber);
    }

    @Transactional
    public Account createSavingsAccount(
            String email,
            BigDecimal openingBalance) {
        Customer customer = findCustomer(email);
        SavingsAccount account = new SavingsAccount(
                generateAccountNumber(),
                customer.getFullName(),
                openingBalance
        );
        return saveNewAccount(customer, account, openingBalance);
    }

    @Transactional
    public Account createCurrentAccount(
            String email,
            BigDecimal openingBalance) {
        Customer customer = findCustomer(email);
        CurrentAccount account = new CurrentAccount(
                generateAccountNumber(),
                customer.getFullName(),
                openingBalance
        );
        return saveNewAccount(customer, account, openingBalance);
    }

    private Account saveNewAccount(
            Customer customer,
            Account account,
            BigDecimal openingBalance) {
        customer.addAccount(account);
        Account savedAccount = accountRepository.save(account);

        // Record the money supplied when the account was opened.
        if (openingBalance.compareTo(BigDecimal.ZERO) > 0) {
            transactionRepository.save(new Transaction(
                    "ACCOUNT_OPENING", openingBalance,
                    savedAccount.getAccountNumber()));
        }
        return savedAccount;
    }

    private Customer findCustomer(String email) {
        return customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Customer not found."));
    }

    private Account findOwnedAccount(String email, String accountNumber) {
        return accountRepository
                .findByAccountNumberAndCustomer_Email(accountNumber, email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Account not found or access denied."));
    }

    private String generateAccountNumber() {
        String accountNumber;
        do {
            accountNumber = "VA" + String.format(
                    Locale.ROOT, "%09d", RANDOM.nextInt(1_000_000_000));
        } while (accountRepository.existsByAccountNumber(accountNumber));
        return accountNumber;
    }
}
