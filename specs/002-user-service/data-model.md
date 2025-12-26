# Data Model: User Service

**Feature**: 002-user-service
**Date**: 2025-12-26

## Entity Relationship Diagram

```text
┌─────────────────────────────────────┐
│              users                  │
├─────────────────────────────────────┤
│ id          SERIAL PRIMARY KEY      │
│ username    VARCHAR(50) UNIQUE      │
│ email       VARCHAR(255) UNIQUE     │
│ password    VARCHAR(255)            │
│ first_name  VARCHAR(100)            │
│ last_name   VARCHAR(100)            │
│ is_admin    BOOLEAN DEFAULT FALSE   │
│ is_active   BOOLEAN DEFAULT FALSE   │
└─────────────────────────────────────┘
              │
              │ 1:N
              ▼
┌─────────────────────────────────────┐
│           team_roles                │
├─────────────────────────────────────┤
│ id          SERIAL PRIMARY KEY      │
│ user_id     INTEGER FK → users(id)  │
│ team_id     VARCHAR(24)             │
│ role        VARCHAR(10)             │
└─────────────────────────────────────┘
```

## Entity: User

Represents a person who can access the system.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Auto-incrementing unique identifier |
| username | VARCHAR(50) | UNIQUE, NOT NULL | Login username, alphanumeric |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Contact email, validated format |
| password | VARCHAR(255) | NOT NULL | Hashed password (werkzeug pbkdf2) |
| first_name | VARCHAR(100) | NOT NULL | User's first name |
| last_name | VARCHAR(100) | NOT NULL | User's last name |
| is_admin | BOOLEAN | DEFAULT FALSE | System-wide admin privilege |
| is_active | BOOLEAN | DEFAULT FALSE | Account activation status |

### Validation Rules

- **username**: 3-50 characters, alphanumeric and underscores only
- **email**: Valid email format (contains @ and domain)
- **password**: Minimum 6 characters (stored as hash)
- **first_name**: 1-100 characters
- **last_name**: 1-100 characters

### State Transitions

```text
[New Registration] → is_active=FALSE, is_admin=FALSE
                          │
                    (Admin activates)
                          │
                          ▼
                    is_active=TRUE
                          │
              ┌───────────┴───────────┐
              │                       │
        (Admin toggles)         (Admin deactivates)
              │                       │
              ▼                       ▼
        is_admin=TRUE           is_active=FALSE
```

## Entity: TeamRole

Associates a user with a team and defines their role within that team.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Auto-incrementing unique identifier |
| user_id | INTEGER | FK → users(id), ON DELETE CASCADE | Reference to user |
| team_id | VARCHAR(24) | NOT NULL | MongoDB ObjectId as string |
| role | VARCHAR(10) | CHECK (LEADER, MEMBER) | Role within the team |

### Validation Rules

- **user_id**: Must reference existing user
- **team_id**: 24-character hexadecimal string (MongoDB ObjectId format)
- **role**: Must be exactly 'LEADER' or 'MEMBER'

### Business Rules

- A user can have multiple team_roles (one per team)
- A user can have different roles in different teams
- When a user is deleted, all their team_roles are deleted (CASCADE)
- team_id is stored as string since Teams are in MongoDB (Team Service)

## Database Schema SQL

```sql
-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    is_admin BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT FALSE
);

-- Create team_roles table
CREATE TABLE IF NOT EXISTS team_roles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    team_id VARCHAR(24) NOT NULL,
    role VARCHAR(10) NOT NULL CHECK (role IN ('LEADER', 'MEMBER')),
    UNIQUE(user_id, team_id)
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_team_roles_user_id ON team_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_team_roles_team_id ON team_roles(team_id);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
```

## JWT Token Payload

When a user logs in, the JWT token contains:

```json
{
    "sub": 1,
    "username": "john_doe",
    "is_admin": false,
    "is_active": true,
    "team_roles": [
        {"team_id": "507f1f77bcf86cd799439011", "role": "LEADER"},
        {"team_id": "507f1f77bcf86cd799439012", "role": "MEMBER"}
    ],
    "exp": 1735257600
}
```

| Field | Description |
|-------|-------------|
| sub | User ID (subject) |
| username | User's username |
| is_admin | System-wide admin flag |
| is_active | Account activation status |
| team_roles | Array of team memberships with roles |
| exp | Token expiration timestamp |
