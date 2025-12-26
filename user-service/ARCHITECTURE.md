# User Service Architecture

Flask service handling user authentication, authorization, and team role management.

## Database Schema (PostgreSQL)

```sql
-- users table
id: SERIAL PRIMARY KEY
username: VARCHAR(50) UNIQUE NOT NULL
email: VARCHAR(100) UNIQUE NOT NULL
password: VARCHAR(255) NOT NULL  -- Werkzeug pbkdf2 hash
first_name: VARCHAR(50)
last_name: VARCHAR(50)
is_admin: BOOLEAN DEFAULT FALSE
is_active: BOOLEAN DEFAULT FALSE  -- Requires admin approval

-- team_roles table (junction for per-team roles)
id: SERIAL PRIMARY KEY
user_id: INTEGER REFERENCES users(id) ON DELETE CASCADE
team_id: VARCHAR(24)  -- MongoDB ObjectId as string
role: VARCHAR(10)     -- 'LEADER' or 'MEMBER'
UNIQUE(user_id, team_id)
```

## Key Files

| File | Purpose |
|------|---------|
| `__init__.py` | Flask app with all route handlers |
| `models.py` | Database CRUD operations |
| `auth.py` | JWT initialization, decorators (`@jwt_required_custom`, `@admin_required`) |
| `db.py` | PostgreSQL connection helper |
| `seed.py` | Creates admin user on first startup |

## Endpoints

### Public
- `POST /signup` - Register (starts as inactive)
- `POST /login` - Returns JWT token

### Authenticated
- `GET /me` - Current user profile with fresh team_roles
- `GET /<user_id>` - Get user (admin, self, or leader of shared team)
- `GET /<user_id>/teams` - User's team roles
- `GET /team/<team_id>` - Users in a specific team

### Admin Only
- `GET /` - List all users
- `PUT /<user_id>/activate` - Approve user
- `PUT /<user_id>/deactivate` - Suspend user
- `PUT /<user_id>/admin` - Toggle admin status
- `DELETE /<user_id>` - Delete user

### Internal (for other services)
- `POST /internal/team-roles` - Add user to team
- `PUT /internal/team-roles/<user_id>/<team_id>` - Update role
- `DELETE /internal/team-roles/<user_id>/<team_id>` - Remove from team
- `DELETE /internal/team-roles/team/<team_id>` - Remove all team roles
- `GET /internal/users/<user_id>` - Get user details

## JWT Payload Structure

```json
{
  "sub": "1",           // user_id as string
  "username": "john",
  "is_admin": false,
  "is_active": true,
  "team_roles": [
    {"team_id": "507f1f77...", "role": "LEADER"},
    {"team_id": "507f1f88...", "role": "MEMBER"}
  ],
  "exp": 1234567890
}
```

## Important Behaviors

1. **New users start inactive** - admin must approve via `/activate`
2. **Password hashing** - Uses Werkzeug's `generate_password_hash` (pbkdf2)
3. **Last admin protection** - Cannot demote/delete the last admin
4. **Self-protection** - Cannot deactivate or delete yourself
5. **Team roles in JWT** - Included at login time but may become stale; other services fetch fresh data via `/internal` endpoints
