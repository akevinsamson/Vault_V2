# 🏦 VAULT V2 — Digital Banking Platform

**A full-stack digital banking simulation built with Java, Spring Boot, React, and PostgreSQL.**

VAULT V2 is a web-based banking application that demonstrates how modern banking systems can be designed using a RESTful backend, secure authentication, relational database management, and a responsive frontend.

🌐 **Live Application:** [VAULT V2](https://vaultv2-vault-banking.vercel.app/)

⚙️ **Backend:** [Render API](https://vault-v2-vbk6.onrender.com/)

---

## 📌 Project Overview

VAULT V2 was developed to explore full-stack application development and understand how frontend interfaces, backend services, authentication mechanisms, and databases work together.

The application provides users with a digital banking dashboard where they can manage accounts, perform banking operations, and view transaction activity.

The project follows a client-server architecture, with a React frontend communicating with a Java Spring Boot backend through REST APIs.

---

## ✨ Key Features

### 🔐 Authentication & Security
- User registration and login.
- Email and password authentication.
- BCrypt password hashing.
- JWT-based authentication.
- Protected API endpoints.
- Account ownership validation.

### 💳 Banking Operations
- Savings account management.
- Current account support.
- Account balance inquiry.
- Deposit funds.
- Withdraw funds.
- Money transfers.
- Transaction history.

### 📊 Banking Dashboard
- Account balance overview.
- Account number and account type display.
- Monthly income and expenditure overview.
- Account activity summary.
- Recent banking activity.

### ☁️ Cloud Infrastructure
- Frontend deployment using Vercel.
- Backend deployment using Render.
- PostgreSQL database hosted on Supabase.
- Database version control using Flyway migrations.

---

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Java 21 |
| Framework | Spring Boot |
| API Architecture | REST APIs |
| Authentication | Spring Security, JWT |
| Password Security | BCrypt |
| ORM | Spring Data JPA, Hibernate |
| Database | PostgreSQL |
| Database Hosting | Supabase |
| Database Migrations | Flyway |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | Git, GitHub |

---

## 🏗️ System Architecture

```text
                  USER
                   |
                   ▼
           REACT FRONTEND
                VERCEL
                   |
                   |
              REST APIs
          JWT Authentication
                   |
                   ▼
          SPRING BOOT BACKEND
                 RENDER
                   |
                   |
             Spring Data JPA
                Hibernate
                   |
                   ▼
           POSTGRESQL DATABASE
                SUPABASE
```

### Application Workflow

1. Users interact with the React frontend.
2. The frontend communicates with the Spring Boot backend through REST APIs.
3. Spring Security handles authentication and authorization.
4. JWT tokens are used to authenticate protected requests.
5. Spring Data JPA and Hibernate handle database interactions.
6. PostgreSQL stores customer, account, and transaction information.

---

## 📁 Project Structure

```text
Vault_V2/
│
├── vault-backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/vault/backend/
│   │       └── resources/
│   │           ├── application.properties
│   │           └── db/
│   │               └── migration/
│   │                   └── V1__create_banking_schema.sql
│   │
│   ├── pom.xml
│   ├── mvnw
│   └── mvnw.cmd
│
├── vault-banking/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## 🚀 Running the Project Locally

### Prerequisites

Install the following:

- Java 21
- Node.js and npm
- Git
- PostgreSQL or a Supabase PostgreSQL database

### 1. Clone the Repository

```bash
git clone https://github.com/akevinsamson/Vault_V2.git

cd Vault_V2
```

### 2. Configure the Backend

Navigate to the backend directory:

```bash
cd vault-backend
```

Configure the following environment variables:

```env
VAULT_DB_URL=jdbc:postgresql://localhost:5432/vault
VAULT_DB_USERNAME=postgres
VAULT_DB_PASSWORD=your_database_password
VAULT_JWT_SECRET=your_secure_jwt_secret
VAULT_CORS_ALLOWED_ORIGINS=http://localhost:5173
```

Use your own database credentials and a securely generated JWT secret.

Flyway automatically manages database migrations when the backend starts.

### 3. Start the Backend

**Windows:**

```powershell
.\mvnw.cmd spring-boot:run
```

**Linux/macOS:**

```bash
./mvnw spring-boot:run
```

Backend URL:

```text
http://localhost:8081
```

### 4. Configure the Frontend

Open another terminal and navigate to:

```bash
cd vault-banking
```

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8081/api
```

### 5. Install Dependencies

```bash
npm install
```

### 6. Run the Frontend

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## 🌍 Production Deployment

VAULT V2 is deployed using three cloud platforms.

| Layer | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Supabase PostgreSQL |

**Live Links**

- Frontend: https://vaultv2-vault-banking.vercel.app/
- Backend: https://vault-v2-vbk6.onrender.com/

The production frontend communicates with the deployed backend using the `VITE_API_BASE_URL` environment variable.

The backend uses environment variables for database credentials, JWT configuration, and allowed CORS origins.

---

## 🔒 Security Considerations

The application incorporates several security mechanisms:

- BCrypt password hashing.
- JWT-based request authentication.
- Protected banking endpoints.
- Account ownership validation.
- Environment-based secret management.
- Database credentials kept outside source control.

**Important:** This is an educational banking simulation. It is not a real financial institution and should not be used to process actual financial transactions.

---

## 🎯 Learning Objectives

This project provided practical experience with:

- Java object-oriented programming.
- Backend development using Spring Boot.
- Designing and consuming REST APIs.
- Authentication and authorization.
- JWT implementation.
- Relational database design.
- PostgreSQL integration.
- Spring Data JPA and Hibernate.
- Database migrations using Flyway.
- React frontend development.
- Cloud deployment and environment configuration.
- Git and GitHub version control.

---

## 👨‍💻 Developer

**Kevin Samson A.**

Computer Science Engineering Student  
Interested in Backend Development, Java, and Full-Stack Engineering.

**GitHub:** [@KevinSamsonA](https://github.com/KevinSamsonA)

---

## ⭐ Acknowledgements

Built as a learning project to explore full-stack development, backend engineering, database integration, and cloud deployment.

If you find VAULT V2 interesting, consider giving the repository a ⭐!
