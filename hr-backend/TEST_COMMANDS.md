# Quick Test Commands for JWT Authentication

## 1. Register a new user

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "fullName": "John Doe"
  }'
```

Response example:
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "email": "user@example.com",
  "fullName": "John Doe",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "role": "USER"
}
```

## 2. Login with credentials

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

## 3. Use JWT token to access protected endpoints

Save the token from login response, then:

```bash
TOKEN="eyJhbGciOiJIUzI1NiJ9..."

# Get all employees
curl -X GET http://localhost:8080/api/employees \
  -H "Authorization: Bearer $TOKEN"

# Create employee
curl -X POST http://localhost:8080/api/employees \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "fullName": "Jane Smith",
    "email": "jane@example.com",
    "cpf": "12345678901",
    "phone": "+5511999999999",
    "birthDate": "1990-01-15",
    "role": "Manager",
    "department": "HR",
    "hireDate": "2024-01-01",
    "salary": 5000.00
  }'
```

## Notes

- Public endpoints: `/api/auth/register`, `/api/auth/login`
- All other endpoints require valid JWT token in `Authorization: Bearer <token>` header
- Token expires in 24 hours
- If token is invalid or missing, you'll get 401 Unauthorized
