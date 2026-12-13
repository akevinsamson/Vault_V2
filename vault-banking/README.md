# VAULT V2 frontend

React + Vite frontend for the VAULT V2 Spring Boot banking API.

## Run locally

Use Node.js and Java 21. Configure the backend's Resend credentials and a private JWT secret as described in [`../vault-backend/API.md`](../vault-backend/API.md). Start the backend on port 8081, then run:

```powershell
npm install
npm run dev
```

The frontend reads `VITE_API_BASE_URL` from `.env`, which defaults to `http://localhost:8081/api`. Restart Vite after changing the API URL. The frontend stores the short-lived Bearer token in tab-scoped `sessionStorage`; it never stores the password or OTP.

## Authentication and banking calls

Customers register with name, email, password, and phone, then verify an emailed OTP. Sign-in and password reset also use emailed OTP codes. The frontend attaches the resulting JWT to customer-specific account requests. It uses the real account list, account creation, deposit, withdrawal, transfer, balance, and transaction-history endpoints. It does not create demo accounts or substitute local balances.

See [`../vault-backend/API.md`](../vault-backend/API.md) for the complete endpoint reference, environment variables, database setup, and response examples.
