# VAULT V2 API

The local backend listens on `http://localhost:8081`. API paths below are relative to `/api`. The React app in `vault-banking/.env` already points to `http://localhost:8081/api`.

## Authentication

Registration creates an active customer immediately. Email verification and password recovery are not implemented. Passwords are stored as BCrypt hashes. A successful sign-in returns a 30-minute HS256 JWT by default. The frontend sends it as a Bearer token on every protected request.

### `POST /auth/register`

Creates a customer. Returns `201 Created`.

Request:

```json
{
  "fullName": "Maya Rao",
  "email": "maya@example.com",
  "password": "example-password",
  "confirmPassword": "example-password",
  "phoneNumber": "+1 555 123 4567"
}
```

Response:

```json
{
  "id": 17,
  "email": "maya@example.com",
  "fullName": "Maya Rao",
  "phoneNumber": "+1 555 123 4567"
}
```

Email is trimmed and stored in lowercase. Passwords must contain 8–72 characters and both password fields must match. Phone number is required. A duplicate email returns `409 Conflict`.

### `POST /auth/login`

Checks the email and password with Spring Security and returns a JWT on success. Returns `200 OK`; invalid credentials return `401 Unauthorized`.

Request:

```json
{
  "email": "maya@example.com",
  "password": "example-password"
}
```

Response:

```json
{
  "accessToken": "<signed-jwt>",
  "tokenType": "Bearer",
  "expiresInSeconds": 1800,
  "customer": {
    "id": 17,
    "email": "maya@example.com",
    "fullName": "Maya Rao",
    "phoneNumber": "+1 555 123 4567"
  }
}
```

No PIN, OTP, password hash, or password is returned.

## Banking endpoints

All banking endpoints require:

```http
Authorization: Bearer <accessToken>
Content-Type: application/json
```

The customer identity is read from the signed token. Clients do not submit a customer ID. Account listing and creation use the authenticated customer; balance, deposit, withdrawal, and transaction-history requests check ownership. Transfers require ownership of the sending account; the receiving account can belong to another customer.

### `GET /accounts/my`

Returns the signed-in customer's accounts. An accountless customer receives `200 OK` with `[]`.

```json
[
  {
    "accountNumber": "VA123456789",
    "holderName": "Maya Rao",
    "balance": 1500.00,
    "accountType": "SAVINGS"
  }
]
```

### `POST /accounts/savings`

Opens a savings account and records a positive opening balance in transaction history. Minimum opening and maintained balance: INR 1,000. Returns `201 Created` with an account response.

```json
{"openingBalance": 1000.00}
```

### `POST /accounts/current`

Opens a current account. Opening balance may be zero. Maximum overdraft: INR 10,000. Returns `201 Created` with an account response.

```json
{"openingBalance": 0.00}
```

### `GET /accounts/{accountNumber}/balance`

Returns the current balance for an account owned by the signed-in customer.

```json
{"accountNumber":"VA123456789","balance":1500.00}
```

### `POST /accounts/{accountNumber}/deposit`

Deposits a positive amount into an account owned by the signed-in customer. The balance and transaction history are updated in one database transaction. Returns `200 OK` with the updated account response.

```json
{"amount":500.00}
```

### `POST /accounts/{accountNumber}/withdraw`

Withdraws a positive amount subject to the savings minimum balance or current overdraft limit. Returns `200 OK` with the updated account response.

```json
{"amount":100.00}
```

### `POST /transfer`

Transfers a positive amount between two different accounts. The sender must belong to the authenticated customer. Both balance changes and both history entries commit or roll back together. Returns `200 OK`.

```json
{
  "fromAccount": "VA123456789",
  "toAccount": "VA987654321",
  "amount": 200.00
}
```

```json
{
  "message": "Transfer successful.",
  "fromAccount": "VA123456789",
  "toAccount": "VA987654321",
  "amount": 200.00
}
```

### `GET /accounts/{accountNumber}/transactions`

Returns newest-first transaction history for an account owned by the signed-in customer.

```json
[
  {
    "id": 42,
    "transactionType": "DEPOSIT",
    "amount": 500.00,
    "accountNumber": "VA123456789",
    "relatedAccountNumber": null,
    "timestamp": "2026-12-13T15:30:00"
  }
]
```

## Responses and validation

Errors have a consistent JSON shape:

```json
{
  "timestamp": "2026-12-13T15:30:00Z",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Savings accounts must maintain a minimum balance of 1000.00.",
  "path": "/api/accounts/VA123456789/withdraw"
}
```

Common status codes: `201` created; `200` success; `400` invalid request; `401` invalid credentials, missing/invalid/expired token; `404` account missing or not owned; `409` duplicate email or data conflict; `422` banking rule failure. Monetary values use decimal JSON numbers and backend `BigDecimal`; amounts must be positive and use no more than two decimal places.

## Database and local run

The normal application profile uses PostgreSQL/Supabase, JDBC SSL, Flyway migrations, and Hibernate schema validation. Get the Supabase JDBC connection host and database password from the Supabase project settings. For the direct connection, set the URL in this form and keep `sslmode=require`:

```text
VAULT_DB_URL=jdbc:postgresql://db.<project-ref>.supabase.co:5432/postgres?sslmode=require
VAULT_DB_USERNAME=postgres
VAULT_DB_PASSWORD=<database-password>
VAULT_JWT_SECRET=<at-least-32-random-bytes>
```

The URL, username, and password must match the connection method displayed in Supabase. If using the Supabase pooler, use its host, port, database, and username with a JDBC URL and `sslmode=require`. Do not commit these values.

PowerShell example to set a random JWT secret and run the API (run from `vault-backend`):

```powershell
$env:VAULT_DB_URL = "jdbc:postgresql://db.<project-ref>.supabase.co:5432/postgres?sslmode=require"
$env:VAULT_DB_USERNAME = "postgres"
$env:VAULT_DB_PASSWORD = "<your-supabase-database-password>"
$randomGenerator = [Security.Cryptography.RandomNumberGenerator]::Create()
$jwtSecretBytes = New-Object byte[] 48
$randomGenerator.GetBytes($jwtSecretBytes)
$env:VAULT_JWT_SECRET = [Convert]::ToBase64String($jwtSecretBytes)
$randomGenerator.Dispose()
.\mvnw.cmd spring-boot:run
```

The first Flyway migration creates the schema for an empty PostgreSQL database. If the Supabase schema already contains tables without Flyway history, startup will fail instead of modifying or adopting those tables. Inspect the database before applying the migration. Existing `vault-backend/data/vaultdb` H2 data is kept separate; this project does not automatically copy it into Supabase.

To explicitly run against the existing local H2 file instead, set a JWT secret and launch with the `local-h2` profile:

```powershell
$randomGenerator = [Security.Cryptography.RandomNumberGenerator]::Create()
$jwtSecretBytes = New-Object byte[] 48
$randomGenerator.GetBytes($jwtSecretBytes)
$env:VAULT_JWT_SECRET = [Convert]::ToBase64String($jwtSecretBytes)
$randomGenerator.Dispose()
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local-h2"
```

Tests use an isolated in-memory H2 database and do not connect to Supabase. Run backend tests with `.\mvnw.cmd clean test`. Build the React app from `vault-banking` with `npm.cmd run build`.

## Architecture

The React API client stores the short-lived JWT in session storage and adds its Bearer header to banking calls. Spring Security authenticates email/password with BCrypt for sign-in and a JWT filter resolves each token to an active customer. Controllers validate request DTOs, services apply ownership and banking rules inside `@Transactional` methods, and Spring Data repositories persist customers, accounts, and transaction records. Flyway owns PostgreSQL schema changes; Hibernate validates the mapped schema at startup.
