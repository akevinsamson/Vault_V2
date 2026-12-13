package com.vault.backend;

import com.vault.backend.model.Customer;
import com.vault.backend.repository.CustomerRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:vault-banking-tests;DB_CLOSE_DELAY=-1",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.flyway.enabled=false",
        "vault.jwt.secret=test-secret-for-vault-jwt-tests-123456789",
        "vault.cors.allowed-origins=http://localhost:5173"
})
@AutoConfigureMockMvc
@Transactional
class BankingOperationsTests {

    private static final String PASSWORD = "Password123";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void registrationAndEmailLoginReturnBcryptProtectedCustomerJwt() throws Exception {
        String email = uniqueEmail("auth");

        MvcResult registered = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registrationRequest(email, PASSWORD)))
                .andExpect(status().isCreated())
                .andReturn();
        String registrationBody = registered.getResponse().getContentAsString();
        assertTrue(registrationBody.contains(email));
        assertFalse(registrationBody.contains(PASSWORD));

        Customer customer = customerRepository.findByEmail(email).orElseThrow();
        assertTrue(customer.isActive());
        assertNotEquals(PASSWORD, customer.getPasswordHash());
        assertTrue(passwordEncoder.matches(PASSWORD, customer.getPasswordHash()));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registrationRequest(email, PASSWORD)))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginRequest(email, "incorrect-password")))
                .andExpect(status().isUnauthorized());

        MvcResult login = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginRequest(email.toUpperCase(), PASSWORD)))
                .andExpect(status().isOk())
                .andReturn();
        String loginBody = login.getResponse().getContentAsString();
        assertTrue(loginBody.contains("accessToken"));
        assertTrue(loginBody.contains(email));
        assertFalse(loginBody.contains("passwordHash"));
        assertFalse(loginBody.contains(PASSWORD));
    }

    @Test
    void registrationRejectsMismatchedPasswordAndMissingPhone() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Test Customer","email":"mismatch@example.test",
                                "password":"Password123","confirmPassword":"OtherPassword123",
                                "phoneNumber":"+919876543210"}
                                """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Test Customer","email":"nophone@example.test",
                                "password":"Password123","confirmPassword":"Password123"}
                                """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void emptyAccountsCreationDepositsWithdrawalsAndHistoryUseCustomerJwt()
            throws Exception {
        String email = uniqueEmail("banking");
        String token = registerAndLogin(email);

        mockMvc.perform(get("/api/accounts/my"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/accounts/my")
                        .header("Authorization", "Basic dXNlcjoxMjM0"))
                .andExpect(status().isUnauthorized());

        assertEquals("[]", mockMvc.perform(get("/api/accounts/my")
                        .header("Authorization", bearer(token)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());

        mockMvc.perform(post("/api/accounts/savings")
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"openingBalance\":999.99}"))
                .andExpect(status().isUnprocessableEntity());

        String savings = mockMvc.perform(post("/api/accounts/savings")
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"openingBalance\":1000.00}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String savingsNumber = extract(savings, "accountNumber");

        String current = mockMvc.perform(post("/api/accounts/current")
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"openingBalance\":0.00}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String currentNumber = extract(current, "accountNumber");

        String listed = mockMvc.perform(get("/api/accounts/my")
                        .header("Authorization", bearer(token)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertTrue(listed.contains(savingsNumber));
        assertTrue(listed.contains(currentNumber));
        assertTrue(listed.contains("SAVINGS"));
        assertTrue(listed.contains("CURRENT"));

        mockMvc.perform(post("/api/accounts/{number}/deposit", savingsNumber)
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":500.00}"))
                .andExpect(status().isOk());
        String updatedBalance = mockMvc.perform(
                        get("/api/accounts/{number}/balance", savingsNumber)
                                .header("Authorization", bearer(token)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertTrue(updatedBalance.contains("1500.00"));

        mockMvc.perform(post("/api/accounts/{number}/deposit", savingsNumber)
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":-1}"))
                .andExpect(status().isBadRequest());
        mockMvc.perform(post("/api/accounts/{number}/withdraw", savingsNumber)
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":500.01}"))
                .andExpect(status().isUnprocessableEntity());

        mockMvc.perform(post("/api/accounts/{number}/withdraw", savingsNumber)
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":100.00}"))
                .andExpect(status().isOk());

        String history = mockMvc.perform(
                        get("/api/accounts/{number}/transactions", savingsNumber)
                                .header("Authorization", bearer(token)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertTrue(history.contains("ACCOUNT_OPENING"));
        assertTrue(history.contains("DEPOSIT"));
        assertTrue(history.contains("WITHDRAWAL"));
    }

    @Test
    void transfersAreAtomicAndAccountsAreCustomerSpecific() throws Exception {
        String ownerEmail = uniqueEmail("owner");
        String otherEmail = uniqueEmail("other");
        String ownerToken = registerAndLogin(ownerEmail);
        String otherToken = registerAndLogin(otherEmail);
        String senderAccount = createAccount(ownerToken, "savings", "1500.00");
        String receiverAccount = createAccount(otherToken, "savings", "1000.00");
        String senderNumber = extract(senderAccount, "accountNumber");
        String receiverNumber = extract(receiverAccount, "accountNumber");

        mockMvc.perform(get("/api/accounts/{number}/balance", senderNumber)
                        .header("Authorization", bearer(otherToken)))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/transfer")
                        .header("Authorization", bearer(ownerToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(transferRequest(senderNumber, receiverNumber, "200.00")))
                .andExpect(status().isOk());

        assertTrue(readBalance(ownerToken, senderNumber).contains("1300.00"));
        assertTrue(readBalance(otherToken, receiverNumber).contains("1200.00"));

        mockMvc.perform(post("/api/transfer")
                        .header("Authorization", bearer(ownerToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(transferRequest(senderNumber, receiverNumber, "300.01")))
                .andExpect(status().isUnprocessableEntity());
        assertTrue(readBalance(ownerToken, senderNumber).contains("1300.00"));
        assertTrue(readBalance(otherToken, receiverNumber).contains("1200.00"));
    }

    @Test
    void currentAccountAllowsItsOverdraftLimitButNotMore() throws Exception {
        String token = registerAndLogin(uniqueEmail("current"));
        String response = createAccount(token, "current", "0.00");
        String accountNumber = extract(response, "accountNumber");

        mockMvc.perform(post("/api/accounts/{number}/withdraw", accountNumber)
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":10000.00}"))
                .andExpect(status().isOk());
        assertTrue(readBalance(token, accountNumber).contains("-10000.00"));

        mockMvc.perform(post("/api/accounts/{number}/withdraw", accountNumber)
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":0.01}"))
                .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void corsPreflightAllowsReactAuthorizationHeader() throws Exception {
        MvcResult result = mockMvc.perform(options("/api/accounts/my")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "GET")
                        .header("Access-Control-Request-Headers", "authorization"))
                .andExpect(status().isOk())
                .andReturn();
        assertEquals("http://localhost:5173",
                result.getResponse().getHeader("Access-Control-Allow-Origin"));
        assertTrue(result.getResponse().getHeader("Access-Control-Allow-Headers")
                .toLowerCase().contains("authorization"));
    }

    private String registerAndLogin(String email) throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registrationRequest(email, PASSWORD)))
                .andExpect(status().isCreated());
        MvcResult login = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginRequest(email, PASSWORD)))
                .andExpect(status().isOk())
                .andReturn();
        return extract(login.getResponse().getContentAsString(), "accessToken");
    }

    private String createAccount(String token, String type, String balance)
            throws Exception {
        return mockMvc.perform(post("/api/accounts/{type}", type)
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"openingBalance\":%s}".formatted(balance)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
    }

    private String readBalance(String token, String accountNumber) throws Exception {
        return mockMvc.perform(get("/api/accounts/{number}/balance", accountNumber)
                        .header("Authorization", bearer(token)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
    }

    private static String registrationRequest(String email, String password) {
        return """
                {"fullName":"Test Customer","email":"%s","password":"%s",
                "confirmPassword":"%s","phoneNumber":"+919876543210"}
                """.formatted(email, password, password);
    }

    private static String loginRequest(String email, String password) {
        return """
                {"email":"%s","password":"%s"}
                """.formatted(email, password);
    }

    private static String transferRequest(String from, String to, String amount) {
        return """
                {"fromAccount":"%s","toAccount":"%s","amount":%s}
                """.formatted(from, to, amount);
    }

    private static String bearer(String token) {
        return "Bearer " + token;
    }

    private static String uniqueEmail(String prefix) {
        return prefix + "+" + System.nanoTime() + "@example.test";
    }

    private static String extract(String json, String field) {
        Matcher matcher = Pattern.compile("\\\"" + field
                + "\\\"\\s*:\\s*\\\"([^\\\"]+)\\\"").matcher(json);
        if (!matcher.find()) {
            throw new AssertionError("Could not find " + field + " in response: " + json);
        }
        return matcher.group(1);
    }
}
