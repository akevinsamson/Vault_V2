package com.vault.backend.controller;

import com.vault.backend.dto.AccountResponse;
import com.vault.backend.dto.TransactionResponse;
import com.vault.backend.dto.TransferResponse;
import com.vault.backend.model.Account;
import com.vault.backend.model.CurrentAccount;
import com.vault.backend.model.Transaction;
import com.vault.backend.service.AccountService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;

import java.math.BigDecimal;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class BankingController {

    private final AccountService accountService;

    public BankingController(AccountService accountService) {
        this.accountService = accountService;
    }

    public record AmountRequest(
            @NotNull(message = "Amount is required.")
            @DecimalMin(value = "0.01", message = "Amount must be greater than zero.")
            @Digits(integer = 17, fraction = 2,
                    message = "Amount must use at most two decimal places.")
            BigDecimal amount
    ) {}

    public record TransferRequest(
            @NotBlank(message = "Source account is required.")
            @Size(max = 11, message = "Account number is invalid.")
            String fromAccount,

            @NotBlank(message = "Destination account is required.")
            @Size(max = 11, message = "Account number is invalid.")
            String toAccount,

            @NotNull(message = "Amount is required.")
            @DecimalMin(value = "0.01", message = "Amount must be greater than zero.")
            @Digits(integer = 17, fraction = 2,
                    message = "Amount must use at most two decimal places.")
            BigDecimal amount
    ) {}

    @PostMapping("/accounts/{accountNumber}/deposit")
    public ResponseEntity<AccountResponse> deposit(
            @PathVariable String accountNumber,
            @Valid @RequestBody AmountRequest request,
            Principal principal) {
        Account account = accountService.deposit(
                principal.getName(), accountNumber, request.amount());
        return ResponseEntity.ok(toResponse(account));
    }

    @PostMapping("/accounts/{accountNumber}/withdraw")
    public ResponseEntity<AccountResponse> withdraw(
            @PathVariable String accountNumber,
            @Valid @RequestBody AmountRequest request,
            Principal principal) {
        Account account = accountService.withdraw(
                principal.getName(), accountNumber, request.amount());
        return ResponseEntity.ok(toResponse(account));
    }

    @PostMapping("/transfer")
    public ResponseEntity<TransferResponse> transfer(
            @Valid @RequestBody TransferRequest request,
            Principal principal) {
        accountService.transfer(
                principal.getName(),
                request.fromAccount(),
                request.toAccount(),
                request.amount()
        );

        return ResponseEntity.ok(new TransferResponse(
                "Transfer successful.",
                request.fromAccount(),
                request.toAccount(),
                request.amount()
        ));
    }

    @GetMapping("/accounts/{accountNumber}/transactions")
    public ResponseEntity<List<TransactionResponse>> getTransactions(
            @PathVariable String accountNumber,
            Principal principal) {
        List<TransactionResponse> transactions = accountService
                .getTransactionHistory(principal.getName(), accountNumber)
                .stream()
                .map(this::toResponse)
                .toList();
        return ResponseEntity.ok(transactions);
    }

    private AccountResponse toResponse(Account account) {
        String accountType = account instanceof CurrentAccount
                ? "CURRENT" : "SAVINGS";
        return new AccountResponse(
                account.getAccountNumber(),
                account.getHolderName(),
                account.getBalance(),
                accountType
        );
    }

    private TransactionResponse toResponse(Transaction transaction) {
        return new TransactionResponse(
                transaction.getId(),
                transaction.getTransactionType(),
                transaction.getAmount(),
                transaction.getAccountNumber(),
                transaction.getRelatedAccountNumber(),
                transaction.getTimestamp()
        );
    }
}