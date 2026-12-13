package com.vault.backend.service;

import com.vault.backend.exception.InvalidTokenException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Clock;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;

@Service
public class JwtService {

    private static final String ALGORITHM = "HmacSHA256";
    private static final String JWT_HEADER = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";

    private final ObjectMapper objectMapper;
    private final Clock clock;
    private final byte[] secret;
    private final long expirationSeconds;

    public JwtService(
            ObjectMapper objectMapper,
            Clock clock,
            @Value("${vault.jwt.secret}") String secret,
            @Value("${vault.jwt.expiration-seconds:1800}") long expirationSeconds) {
        this.objectMapper = objectMapper;
        this.clock = clock;
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        this.expirationSeconds = expirationSeconds;
        if (this.secret.length < 32) {
            throw new IllegalStateException(
                    "VAULT_JWT_SECRET must contain at least 32 bytes.");
        }
    }

    public String createToken(String email) {
        Instant now = Instant.now(clock);
        Map<String, Object> claims = Map.of(
                "iss", "vault-api",
                "sub", email,
                "iat", now.getEpochSecond(),
                "exp", now.plusSeconds(expirationSeconds).getEpochSecond()
        );
        try {
            String encodedHeader = encode(JWT_HEADER);
            String encodedPayload = encode(objectMapper.writeValueAsString(claims));
            String signingInput = encodedHeader + "." + encodedPayload;
            return signingInput + "." + Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(sign(signingInput));
        } catch (Exception exception) {
            throw new IllegalStateException("Could not create a sign-in token.", exception);
        }
    }

    public String readEmail(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3) {
                throw new InvalidTokenException("Invalid sign-in token.");
            }

            Map<?, ?> header = objectMapper.readValue(decode(parts[0]), Map.class);
            if (!"HS256".equals(header.get("alg"))) {
                throw new InvalidTokenException("Invalid sign-in token.");
            }

            String signingInput = parts[0] + "." + parts[1];
            byte[] suppliedSignature = Base64.getUrlDecoder().decode(parts[2]);
            if (!MessageDigest.isEqual(sign(signingInput), suppliedSignature)) {
                throw new InvalidTokenException("Invalid sign-in token.");
            }

            Map<?, ?> claims = objectMapper.readValue(decode(parts[1]), Map.class);
            Object subject = claims.get("sub");
            Object expiration = claims.get("exp");
            if (!"vault-api".equals(claims.get("iss"))
                    || !(subject instanceof String email) || email.isBlank()
                    || !(expiration instanceof Number expiry)
                    || expiry.longValue() <= Instant.now(clock).getEpochSecond()) {
                throw new InvalidTokenException(
                        "The sign-in token is invalid or expired.");
            }
            return email;
        } catch (InvalidTokenException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new InvalidTokenException("Invalid sign-in token.");
        }
    }

    public long getExpirationSeconds() {
        return expirationSeconds;
    }

    private String encode(String value) {
        return Base64.getUrlEncoder().withoutPadding()
                .encodeToString(value.getBytes(StandardCharsets.UTF_8));
    }

    private String decode(String value) {
        return new String(Base64.getUrlDecoder().decode(value), StandardCharsets.UTF_8);
    }

    private byte[] sign(String value) throws Exception {
        Mac mac = Mac.getInstance(ALGORITHM);
        mac.init(new SecretKeySpec(secret, ALGORITHM));
        return mac.doFinal(value.getBytes(StandardCharsets.UTF_8));
    }
}
