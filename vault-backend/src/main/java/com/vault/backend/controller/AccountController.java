package com.vault.backend.controller;

import com.vault.backend.dto.AccountResponse;
import com.vault.backend.dto.BalanceResponse;
import com.vault.backend.model.Account;
import com.vault.backend.model.CurrentAccount;
import com.vault.backend.service.AccountService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PathVariable;

import java.math.BigDecimal;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    public record AccountRequest(
            @NotNull(message = "Opening balance is required.")
            @DecimalMin(value = "0.00", message = "Opening balance cannot be negative.")
            @Digits(integer = 17, fraction = 2,
                    message = "Opening balance must use at most two decimal places.")
            BigDecimal openingBalance
    ) {}

    @PostMapping("/savings")
    public ResponseEntity<AccountResponse> createSavings(
            @Valid @RequestBody AccountRequest request,
            Principal principal) {
        Account account = accountService.createSavingsAccount(
                principal.getName(), request.openingBalance());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(toResponse(account));
    }

    @PostMapping("/current")
    public ResponseEntity<AccountResponse> createCurrent(
            @Valid @RequestBody AccountRequest request,
            Principal principal) {
        Account account = accountService.createCurrentAccount(
                principal.getName(), request.openingBalance());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(toResponse(account));
    }

    @GetMapping("/my")
    public ResponseEntity<List<AccountResponse>> getMyAccounts(
            Principal principal) {
        List<AccountResponse> accounts = accountService
                .getMyAccounts(principal.getName())
                .stream()
                .map(this::toResponse)
                .toList();
        return ResponseEntity.ok(accounts);
    }

    @GetMapping("/{accountNumber}/balance")
    public ResponseEntity<BalanceResponse> getBalance(
            @PathVariable String accountNumber,
            Principal principal) {
        BigDecimal balance = accountService.getBalance(
                principal.getName(), accountNumber);
        return ResponseEntity.ok(new BalanceResponse(accountNumber, balance));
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
}