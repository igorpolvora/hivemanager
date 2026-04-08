# 🚀 Quick Start Guide - HR Automation System

## Prerequisites

- Node.js 16+ installed
- npm or yarn
- Docker (for PostgreSQL)
- Java 17+ (for backend)
- Maven 3.9+

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│           HR Automation System (April 2026)         │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────────┐         ┌──────────────────┐ │
│  │   React Frontend │         │  Java Backend    │ │
│  │   (http://3000)  │────────▶│ (http://8080)    │ │
│  │   - Login/Reg    │         │ - Auth JWT       │ │
│  │   - Dashboard    │◀────────│ - Employees CRUD │ │
│  │   - Employees    │◀────────│ - Documents      │ │
│  └──────────────────┘         │ - Checklists     │ │
│         │                     └──────────────────┘ │
│         │                             │            │
│         │                             │            │
│         └─────────────────────────────┘            │
│                      │                             │
│            ┌─────────▼──────────┐                 │
│            │  PostgreSQL 15     │                 │
│            │  (localhost:5432)  │                 │
│            └────────────────────┘                 │
│                                                   │
└─────────────────────────────────────────────────────┘
```

## Step-by-Step Startup

### 1️⃣ Start PostgreSQL Database

In terminal, run:

```bash
cd ~/Documents/Java/WorkSpace/Hive/hr-automation
docker compose -f docker-compose.postgres.yml up -d
```

Verify it's running:
```bash
docker ps
```

### 2️⃣ Start Java Backend

In a NEW terminal, run:

```bash
cd ~/Documents/Java/WorkSpace/Hive/hr-backend
./mvnw spring-boot:run
```

Wait for output like:
```
Started HrBackendApplication in X seconds
```

Backend will be available at: `http://localhost:8080/api`

### 3️⃣ Start React Frontend

In another NEW terminal, run:

```bash
cd ~/Documents/Java/WorkSpace/Hive/hr-frontend
npm run dev
```

Frontend will be available at: `http://localhost:3000`

---

## 🧪 Testing the System

### Register a New User

1. Open browser: `http://localhost:3000/register`
2. Fill in form:
   - Email: `user@example.com`
   - Password: `password123`
   - Full Name: `Test User`
3. Click "Register"
4. Should redirect to Dashboard

### Login

1. Go to `http://localhost:3000/login`
2. Use credentials from registration
3. Should see Dashboard with employees list

### Test Backend with cURL

Register user:
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "fullName": "Test User"
  }'
```

You'll get a response with a JWT token:
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "email": "test@example.com",
  "fullName": "Test User",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "role": "USER"
}
```

Use token to get employees:
```bash
TOKEN="eyJhbGciOiJIUzI1NiJ9..."

curl -X GET http://localhost:8080/api/employees \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📁 Project Structure

```
Hive/
├── hr-automation/           # Frontend (Next.js) - BEING PHASED OUT
│   ├── docker-compose.postgres.yml
│   └── postgres-init.sql
│
├── hr-backend/              # Java Backend (NEW)
│   ├── pom.xml
│   ├── src/main/java/com/hrautomation/backend/
│   │   ├── entity/          # JPA entities (Employee, AuthUser, etc)
│   │   ├── repository/      # JpaRepository interfaces
│   │   ├── controller/      # REST controllers
│   │   ├── service/         # Business logic (AuthService)
│   │   ├── config/          # Security & JWT config
│   │   └── util/            # JWT utilities
│   ├── src/main/resources/
│   │   └── application.yml  # Configuration
│   └── README.md            # Backend docs
│
└── hr-frontend/             # React Frontend (NEW - ACTIVE)
    ├── src/
    │   ├── pages/           # Login, Register, Dashboard
    │   ├── components/      # ProtectedRoute, etc
    │   ├── context/         # AuthContext for state
    │   ├── styles/          # CSS files
    │   ├── api.ts          # API client with axios
    │   ├── App.tsx         # Router & Auth logic
    │   └── main.tsx        # React root
    ├── vite.config.ts      # Vite configuration
    ├── tsconfig.json       # TypeScript config
    ├── package.json        # Dependencies
    └── README.md           # Frontend docs
```

---

## 🔐 Authentication Flow

1. **Register** → POST `/api/auth/register` → Get JWT token
2. **Token stored** → localStorage (`authToken`, `authUser`)
3. **API calls** → Include `Authorization: Bearer <token>` header
4. **Protected routes** → ProtectedRoute component checks `isAuthenticated`
5. **Token expires** → 24 hours (configurable)
6. **Logout** → Clear localStorage

---

## 🛠️ Configuration

### Backend (hr-backend)

Environment variables:
```bash
export DATABASE_URL=jdbc:postgresql://localhost:5432/hive_db
export DATABASE_USER=hive_user
export DATABASE_PASSWORD=hive_pass
export JWT_SECRET=your-super-secret-key-min-32-chars
export JWT_EXPIRATION=86400000  # 24 hours in ms
```

### Frontend (hr-frontend)

`.env.local`:
```
VITE_API_URL=http://localhost:8080/api
```

---

## 📊 Available Endpoints

### Authentication (Public)
- `POST /api/auth/register`
- `POST /api/auth/login`

### Employees (Protected)
- `GET /api/employees`
- `GET /api/employees/{id}`
- `POST /api/employees`
- `PUT /api/employees/{id}`
- `DELETE /api/employees/{id}`

### Checklists (Protected)
- `GET /api/onboarding-checklist`
- `GET /api/onboarding-checklist/employee/{employeeId}`
- `POST /api/onboarding-checklist`
- `PUT /api/onboarding-checklist/{id}`
- `DELETE /api/onboarding-checklist/{id}`

### Documents (Protected)
- `GET /api/documents`
- `GET /api/documents/employee/{employeeId}`
- `POST /api/documents`
- `PUT /api/documents/{id}`
- `DELETE /api/documents/{id}`

---

## 🐛 Troubleshooting

### PostgreSQL won't start
```bash
docker compose -f docker-compose.postgres.yml down
docker volume rm hive_postgres_data
docker compose -f docker-compose.postgres.yml up -d
```

### Backend won't compile
```bash
cd hr-backend
./mvnw clean package
```

### Frontend build errors
```bash
cd hr-frontend
npm install
npm run build
```

### CORS errors
- Frontend proxy is configured in `vite.config.ts`
- Backend CORS should allow `http://localhost:3000`

### Token invalid/expired
- Log out and log back in to get new token
- Token stored in browser localStorage

---

## 📝 Next Steps

- [ ] Deploy to Vercel (frontend) with Production env vars
- [ ] Deploy to Railway (backend)
- [ ] Add more employee fields and validations
- [ ] Create Leave Request endpoints
- [ ] Add n8n workflow integration
- [ ] Create mobile app version
- [ ] Add role-based access control (RBAC)
- [ ] Implement two-factor authentication

---

## 📚 Documentation

- [Backend README](./hr-backend/README.md)
- [Frontend README](./hr-frontend/README.md)
- [Backend Test Commands](./hr-backend/TEST_COMMANDS.md)
- [PostgreSQL Setup](./hr-automation/README.md)

---

## 👨‍💻 Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React 19, Vite, TypeScript, React Router, Axios, CSS |
| **Backend** | Spring Boot 3.5.13, Java 17, Spring Security, JWT (JJWT) |
| **Database** | PostgreSQL 15, Docker |
| **Build Tools** | Maven 3.9.9, npm |
| **API** | RESTful (JSON), JWT Authentication |

---

Generated: April 8, 2026
Last Updated: JWT Authentication + React Frontend Implementation Complete ✅
