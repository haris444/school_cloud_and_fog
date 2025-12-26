# Research: User Service

**Feature**: 002-user-service
**Date**: 2025-12-26

## JWT Authentication with Flask

**Decision**: Use Flask-JWT-Extended for JWT token management

**Rationale**:
- Built-in decorators for protected routes (`@jwt_required()`)
- Easy token creation with `create_access_token()`
- Supports custom claims (user_id, username, is_admin, team_roles)
- Well-documented and actively maintained
- Integrates cleanly with Flask

**Alternatives Considered**:
- PyJWT (raw library): More control but requires manual decorator implementation
- Flask-Login: Session-based, not suitable for stateless JWT
- Authlib: Overkill for simple JWT needs

**Implementation Notes**:
- Set `JWT_SECRET_KEY` from environment variable
- Token expiration: 24 hours (configurable)
- Include custom claims: `user_id`, `username`, `is_admin`, `is_active`, `team_roles`

## Password Hashing

**Decision**: Use Werkzeug's security module (pbkdf2)

**Rationale**:
- Already included with Flask (no extra dependency)
- Uses `generate_password_hash()` and `check_password_hash()`
- Secure default settings (pbkdf2:sha256, 600000 iterations)
- Matches constitution requirement

**Alternatives Considered**:
- bcrypt: Excellent but adds dependency
- argon2: More modern but adds dependency
- hashlib directly: Insecure without proper salting

**Implementation Notes**:
- Use default method (pbkdf2:sha256)
- No need for custom salt management

## PostgreSQL Schema Design

**Decision**: Two tables - `users` and `team_roles` with foreign key relationship

**Rationale**:
- Matches SPECIFICATIONS.md data model exactly
- Simple relational design
- TeamRole references team_id as string (MongoDB ObjectId)

**Schema**:
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    is_admin BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT FALSE
);

CREATE TABLE team_roles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    team_id VARCHAR(24) NOT NULL,
    role VARCHAR(10) NOT NULL CHECK (role IN ('LEADER', 'MEMBER'))
);

CREATE INDEX idx_team_roles_user_id ON team_roles(user_id);
CREATE INDEX idx_team_roles_team_id ON team_roles(team_id);
```

## Database Connection Pattern

**Decision**: Use connection-per-request pattern with psycopg2

**Rationale**:
- Simple and stateless
- No connection pooling needed for development
- Flask debug mode handles reloading safely

**Implementation Notes**:
- Get connection from helper function
- Use context manager for automatic cleanup
- Read credentials from environment variables

## Admin Seeding Strategy

**Decision**: Check and seed on application startup

**Rationale**:
- Ensures admin exists before any requests
- Idempotent (checks if admin already exists)
- Simple implementation

**Implementation Notes**:
- Default admin: username=`admin`, email=`admin@pms.local`, password=`admin123`
- Mark as `is_active=True` and `is_admin=True`
- Skip if user with username `admin` already exists
- Log seeding action for visibility

## API Error Response Format

**Decision**: Consistent JSON error format

**Rationale**:
- Frontend can reliably parse errors
- Follows REST best practices

**Format**:
```json
{
    "error": "Error message here",
    "status": 400
}
```

**HTTP Status Codes**:
- 200: Success
- 201: Created
- 400: Bad Request (validation errors)
- 401: Unauthorized (missing/invalid token)
- 403: Forbidden (insufficient permissions)
- 404: Not Found
- 409: Conflict (duplicate username/email)
- 500: Internal Server Error
