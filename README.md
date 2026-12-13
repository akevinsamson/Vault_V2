# 🏦 VAULT V2 — Digital Banking Platform

A full-stack digital banking application built with **Java Spring Boot, React, and PostgreSQL**. VAULT provides a secure banking experience with account management, authentication, and financial transaction operations.

🌐 **Live Application:** https://vaultv2-vault-banking.vercel.app/

🔗 **Backend API:** https://vault-v2-vbk6.onrender.com/

---

## 📸 Overview

VAULT V2 is a full-stack banking simulation designed to demonstrate how a modern banking application can be structured using a frontend, backend REST API, and relational database.

The application features a responsive dashboard, secure user authentication, account management, and transaction functionality.

---

## ✨ Features

### 🔐 Authentication & Security
- User registration and login.
- Email and password authentication.
- BCrypt password hashing.
- JWT-based authentication.
- Protected banking endpoints.
- Account ownership validation.

### 💳 Banking Operations
- Savings account management.
- Current account support.
- Account balance inquiry.
- Deposit funds.
- Withdraw funds.
- Money transfers.
- Transaction history.

### 📊 Dashboard
- Account balance overview.
- Account information.
- Monthly income and expenditure overview.
- Account activity summary.
- Transaction insights.

### ☁️ Cloud Deployment
- Frontend hosted on Vercel.
- Backend hosted on Render.
- PostgreSQL database hosted on Supabase.
- Flyway database migrations.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Java 21, Spring Boot |
| Security | Spring Security, JWT, BCrypt |
| Database | PostgreSQL, Supabase |
| ORM | Spring Data JPA, Hibernate |
| Database Migrations | Flyway |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

---

## 🏗️ Architecture

```text
              USER
               |
               ▼
       REACT FRONTEND
          (Vercel)
               |
               | REST API
               | JWT Authentication
               ▼
       SPRING BOOT BACKEND
           (Render)
               |
          Spring Data JPA
               |
               ▼
        POSTGRESQL DATABASE
            (Supabase)
```

The frontend communicates with the backend through REST APIs. The backend handles authentication, business logic, banking operations, and database interactions.

---

## 📁 Project Structure

```text
Vault_V2/
│
├── vault-backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   │           └── db/
│   │               └── migration/
│   ├── pom.xml
│   └── mvnw
│
├── vault-banking/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## 🚀 Running Locally

### Prerequisites

Make sure you have installed:

- Java 21
- Node.js and npm
- Maven (optional, Maven Wrapper is included)
- PostgreSQL or a Supabase project
- Git

### 1. Clone the repository

```bash
git clone https://github.com/akevinsamson/Vault_V2.git
cd Vault_V2
```

### 2. Configure the backend

Navigate to the backend:

```bash
cd vault-backend
```

Configure the required environment variables:

```env
VAULT_DB_URL=jdbc:postgresql://localhost:5432/vault
VAULT_DB_USERNAME=postgres
VAULT_DB_PASSWORD=your_database_password
VAULT_JWT_SECRET=your_secure_jwt_secret
VAULT_CORS_ALLOWED_ORIGINS=http://localhost:5173
```

The backend uses Flyway to manage database migrations.

### 3. Start the backend

On Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

On Linux/macOS:

```bash
./mvnw spring-boot:run
```

Backend development URL:

```text
http://localhost:8081
```

### 4. Configure the frontend

Open another terminal:

```bash
cd vault-banking
```

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8081/api
```

### 5. Install dependencies and start the frontend

```bash
npm install
npm run dev
```

Frontend development URL:

```text
http://localhost:5173
```

---

## 🌍 Production Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Supabase PostgreSQL |

Production frontend:

https://vaultv2-vault-banking.vercel.app/

Production backend:

https://vault-v2-vbk6.onrender.com/

---

## 🔒 Security Notes

- Passwords are stored using BCrypt hashing.
- JWT authentication protects secured API endpoints.
- Banking operations enforce account ownership checks.
- Database credentials and JWT secrets are configured through environment variables.
- Sensitive configuration files should never be committed to GitHub.

**Note:** VAULT V2 is an educational banking simulation and is not intended for real financial transactions or production banking use.

---

## 🎯 Project Objectives

This project was developed to explore and implement:

- Full-stack application development.
- REST API design and integration.
- Object-oriented programming using Java.
- Backend development with Spring Boot.
- Authentication and authorization.
- Relational database design.
- Database migrations.
- Cloud deployment and environment configuration.

---

## 👨‍💻 Developer

**Kevin Samson A.**

Computer Science Engineering Student

GitHub: https://github.com/akevinsamson

---

⭐ If you find this project interesting, consider giving the repository a star!
