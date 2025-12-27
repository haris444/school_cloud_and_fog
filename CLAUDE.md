# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Project Management System (PMS) - a simplified Jira-like web application using microservices architecture. Manages teams, projects, and tasks with role-based access control.

**Course:** Cloud and Fog Computing Services (PLH513)

## Architecture

```
                     +------------------+
                     |      Nginx       |
                     |   (Port 80)      |
                     +--------+---------+
                              |
          +-------------------+-------------------+
          |                   |                   |
   +------v------+    +-------v------+    +------v------+
   | User Service|    | Team Service |    | Task Service|
   |  (5001)     |    |   (5002)     |    |   (5003)    |
   +------+------+    +-------+------+    +------+------+
          |                   |                  |
          v                   +------------------+
   +------------+                      |
   | PostgreSQL |              +-------v-------+
   |  (5432)    |              |    MongoDB    |
   +------------+              |   (27017)     |
                               +---------------+
```

### Data Hierarchy
```
Team -> Project -> Task -> Comments[]
```

### Service Communication
- **User Service**: Owns user data and team role mappings
- **Team Service**: Calls User Service for member info, Task Service for project counts
- **Task Service**: Owns projects, tasks, and comments. Calls Team Service for team validation

## Commands

### Docker Operations
```bash
# Start all services
docker-compose up -d

# View logs (follow)
docker-compose logs -f [service-name]

# Rebuild specific service
docker-compose build [service-name]
docker-compose up -d [service-name]

# Restart a service
docker-compose restart [service-name]
```

### Direct Service Testing (bypasses Nginx)
```bash
# User Service
curl http://localhost:5001/health

# Team Service
curl http://localhost:5002/health

# Task Service
curl http://localhost:5003/health
```

### Via Nginx Gateway
```bash
# Login
curl -X POST http://localhost/api/users/login -H "Content-Type: application/json" -d '{"username":"admin","password":"admin123"}'

# Using token
curl http://localhost/api/teams/ -H "Authorization: Bearer <token>"
```

## API Routing (Nginx)

| External Path | Internal Service | Internal Path |
|---------------|------------------|---------------|
| `/api/users/*` | user-service:5000 | `/*` |
| `/api/teams/<id>/projects` | task-service:5000 | `/<id>/projects` |
| `/api/teams/*` | team-service:5000 | `/*` |
| `/api/projects/*` | task-service:5000 | `/projects/*` |
| `/api/tasks/*` | task-service:5000 | `/*` |
| `/*` | frontend:3000 | `/*` |

## Database Schemas

### PostgreSQL (User Service)
- **users**: id, username, email, password, first_name, last_name, is_admin, is_active
- **team_roles**: id, user_id, team_id (MongoDB ObjectId string), role (LEADER/MEMBER)

### MongoDB (Team & Task Services)
- **teams**: _id, name, description, created_at (Team Service)
- **projects**: _id, name, description, team_id (string), status, created_at (Task Service)
- **tasks**: _id, title, description, status, priority, project_id, assignee_id, created_by, due_date, created_at, updated_at (Task Service)
- **comments**: _id, task_id, author_id, text, created_at (Task Service)

## Role System

```
User
├── is_admin: true/false (system-wide)
└── team_roles[] (per-team from TeamRole table)
    ├── Team A: LEADER
    └── Team B: MEMBER
```

**Important**: Team roles are fetched fresh from User Service on each request (not cached in JWT) to avoid stale data issues.

## Key Implementation Details

1. **JWT Strategy**: Shared `JWT_SECRET_KEY` across all services. Each service verifies tokens independently.

2. **Cross-DB References**: User.id (INT) stored in MongoDB documents. Foreign keys not enforced - handled at application level.

3. **Cascade Deletes**:
   - Team deletion -> orphans projects (sets team_id=null) + removes team roles
   - Project deletion -> deletes all tasks + comments (local to Task Service)
   - Task deletion -> deletes associated comments

4. **Permission Checks**:
   - Admin: `is_admin` flag in user
   - Leader: user has LEADER role in specific team (fresh from User Service)
   - Member: user has any role in team

5. **Internal Endpoints**: Services expose `/internal/*` endpoints for service-to-service communication without auth.

## Frontend Structure

- **React 18 + Vite** (no CSS framework)
- **React Router 6** for navigation
- **AuthContext** for global auth state
- Pages: Login, Signup, Dashboard, Teams, TeamDetail, Project, TaskDetail, TaskEdit, MyTasks, Admin

## Environment Variables (.env)

```
JWT_SECRET_KEY=<shared-secret>
POSTGRES_USER=pms_user
POSTGRES_PASSWORD=pms_password
POSTGRES_DB=pms_users
MONGO_URI=mongodb://mongodb:27017
MONGO_DB=pms_data
USER_SERVICE_URL=http://user-service:5000
TEAM_SERVICE_URL=http://team-service:5000
TASK_SERVICE_URL=http://task-service:5000
```

## Default Admin Account

Username: `admin`
Password: `admin123`

Created automatically on first startup via seed.py.

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
