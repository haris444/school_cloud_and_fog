# Quickstart: User Service

**Feature**: 002-user-service
**Date**: 2025-12-26

## Prerequisites

- Docker containers running (`docker-compose up`)
- PostgreSQL healthy on port 5432
- User Service accessible on port 5001 (direct) or via Nginx gateway

## Test Scenarios

### Scenario 1: Admin Login (Seeded User)

The system seeds an admin user on startup.

```bash
# Login as admin
curl -X POST http://localhost:5001/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

**Expected Response**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@pms.local",
    "first_name": "System",
    "last_name": "Administrator",
    "is_admin": true,
    "is_active": true
  }
}
```

### Scenario 2: User Registration

```bash
# Register a new user
curl -X POST http://localhost:5001/signup \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "secret123",
    "first_name": "John",
    "last_name": "Doe"
  }'
```

**Expected Response** (201 Created):
```json
{
  "id": 2,
  "username": "john_doe",
  "email": "john@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "is_admin": false,
  "is_active": false
}
```

### Scenario 3: Login Blocked for Inactive User

```bash
# Try to login as inactive user
curl -X POST http://localhost:5001/login \
  -H "Content-Type: application/json" \
  -d '{"username": "john_doe", "password": "secret123"}'
```

**Expected Response** (401 Unauthorized):
```json
{
  "error": "Account is pending approval"
}
```

### Scenario 4: Admin Activates User

```bash
# Get admin token first (from Scenario 1)
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Activate user
curl -X PUT http://localhost:5001/2/activate \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response**:
```json
{
  "id": 2,
  "username": "john_doe",
  "email": "john@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "is_admin": false,
  "is_active": true
}
```

### Scenario 5: User Can Now Login

```bash
# Login as activated user
curl -X POST http://localhost:5001/login \
  -H "Content-Type: application/json" \
  -d '{"username": "john_doe", "password": "secret123"}'
```

**Expected Response** (200 OK):
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 2,
    "username": "john_doe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "is_admin": false,
    "is_active": true
  }
}
```

### Scenario 6: Get Current User Profile

```bash
# Use john's token
USER_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X GET http://localhost:5001/me \
  -H "Authorization: Bearer $USER_TOKEN"
```

**Expected Response**:
```json
{
  "id": 2,
  "username": "john_doe",
  "email": "john@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "is_admin": false,
  "is_active": true
}
```

### Scenario 7: Admin Lists All Users

```bash
curl -X GET http://localhost:5001/ \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response**:
```json
[
  {
    "id": 1,
    "username": "admin",
    "email": "admin@pms.local",
    "first_name": "System",
    "last_name": "Administrator",
    "is_admin": true,
    "is_active": true
  },
  {
    "id": 2,
    "username": "john_doe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "is_admin": false,
    "is_active": true
  }
]
```

### Scenario 8: Non-Admin Cannot List Users

```bash
curl -X GET http://localhost:5001/ \
  -H "Authorization: Bearer $USER_TOKEN"
```

**Expected Response** (403 Forbidden):
```json
{
  "error": "Admin access required"
}
```

### Scenario 9: Via Nginx Gateway

All endpoints work through Nginx on port 80:

```bash
# Login via gateway
curl -X POST http://localhost/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'

# Get profile via gateway
curl -X GET http://localhost/api/users/me \
  -H "Authorization: Bearer $TOKEN"

# Health check via gateway
curl http://localhost/api/users/health
```

## Validation Checklist

- [ ] Admin user is seeded on startup
- [ ] Admin can login with default credentials
- [ ] New users register with is_active=false
- [ ] Inactive users cannot login
- [ ] Admin can activate users
- [ ] Activated users can login
- [ ] JWT token contains correct claims
- [ ] /me returns current user profile
- [ ] Admin can list all users
- [ ] Non-admin cannot access admin endpoints
- [ ] All endpoints work via Nginx gateway
- [ ] Health endpoint shows database connected
