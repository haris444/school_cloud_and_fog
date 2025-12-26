<!--
## Sync Impact Report

**Version Change**: 0.0.0 → 1.0.0 (MAJOR - Initial constitution ratification)

**Modified Principles**: N/A (initial version)

**Added Sections**:
- Core Principles (5 principles)
- Technology Stack
- Development Workflow
- Governance

**Removed Sections**: N/A (initial version)

**Templates Status**:
- `.specify/templates/plan-template.md` - ✅ Compatible (Constitution Check section exists)
- `.specify/templates/spec-template.md` - ✅ Compatible (Requirements align with principles)
- `.specify/templates/tasks-template.md` - ✅ Compatible (Phase structure supports Full-Feature approach)

**Follow-up TODOs**: None
-->

# Project Management System (PMS) Constitution

## Core Principles

### I. Microservices Architecture

The system MUST be composed of independent, loosely-coupled services with clear boundaries:

- **User Service**: Handles authentication, authorization, and user management (PostgreSQL)
- **Team Service**: Manages teams and projects (MongoDB)
- **Task Service**: Handles tasks, comments, and attachments (MongoDB)
- **Frontend Service**: React-based web interface

Each service MUST:
- Run in its own Docker container
- Expose a REST API on a dedicated port
- Own its data store (no shared databases across services)
- Be independently deployable and restartable

**Rationale**: Microservices enable independent development, testing, and scaling. This architecture is a course requirement for PLH513.

### II. API-First Design

All backend functionality MUST be exposed through RESTful HTTP APIs:

- Use standard HTTP methods: GET (read), POST (create), PUT/PATCH (update), DELETE (remove)
- Return JSON responses with consistent structure
- Include proper HTTP status codes (200, 201, 400, 401, 403, 404, 500)
- Document all endpoints with their access control requirements

Inter-service communication MUST be minimized. Services should be mostly independent, fetching cross-service data only when necessary.

**Rationale**: API-first ensures clear contracts between frontend and backend, enables parallel development, and makes testing straightforward.

### III. Containerization with Docker

All components MUST run in Docker containers orchestrated via Docker Compose:

- Each service has its own Dockerfile
- A single `docker-compose.yml` defines the entire stack
- Environment variables in `.env` file for configuration
- Shared volumes for file uploads (`./uploads`)
- Nginx serves as the API gateway/reverse proxy

Container requirements:
- Hot reloading enabled via bind mounts during development
- Line endings MUST be LF (not CRLF) for cross-platform compatibility
- Containers MUST be deployable to GCP Ubuntu VM without modification

**Rationale**: Docker ensures consistent environments across development and production. This is a course requirement for PLH513.

### IV. Role-Based Access Control

The system MUST enforce strict role-based permissions:

- **Admin (system-wide)**: Manages all users, creates/deletes teams, views all data read-only
- **Team Leader (per-team)**: Manages their team, creates/assigns tasks, full CRUD within team
- **Team Member (per-team)**: Views team data, updates own tasks, adds comments

Security requirements:
- Stateless JWT authentication with shared `JWT_SECRET_KEY` across services
- Each service validates tokens locally (no central auth server calls)
- User roles and team memberships embedded in JWT payload
- Passwords hashed with werkzeug (pbkdf2)
- New users require Admin approval before activation

**Rationale**: Clear role separation prevents unauthorized access and matches the assignment specification.

### V. Simplicity First

Code MUST be simple, focused, and free of unnecessary complexity:

- **No over-engineering**: Build only what is explicitly required
- **No dead code**: Remove unused code immediately; do not comment it out
- **No backward compatibility**: When changing code, update all usages; maintain only ONE way to do things
- **No premature abstraction**: Three similar lines are better than a helper function used once
- **No speculative features**: Do not build for hypothetical future requirements

When in doubt, choose the simpler solution. Complexity MUST be justified with a concrete, immediate need.

**Rationale**: Academic projects have fixed deadlines. Unnecessary complexity wastes time and introduces bugs.

## Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | React + Vite | Single-page application |
| Backend | Python 3.x + Flask | Microservices |
| User DB | PostgreSQL | Relational data (users, roles) |
| Team/Task DB | MongoDB | Document data (teams, projects, tasks) |
| Gateway | Nginx | Reverse proxy, routing |
| Containers | Docker + Docker Compose | Orchestration |
| Cloud | Google Cloud Platform | Production deployment |

Visualization libraries: Chart.js or Recharts for dashboard charts.

## Development Workflow

### Full-Feature Approach

Implement each component completely before moving to the next:

1. **Phase 0**: Docker infrastructure skeleton
2. **Phase 1**: User Service (full CRUD, auth, admin functions)
3. **Phase 2**: Team Service (full CRUD, member management)
4. **Phase 3**: Task Service (full CRUD, comments, attachments)
5. **Phase 4**: Frontend (all pages, full integration)
6. **Phase 5**: Polish and GCP deployment

### Code Standards

- Flask services run on internal port 5000, exposed on unique host ports (5001, 5002, 5003)
- Frontend on port 3000
- All API routes prefixed with `/api/`
- Error responses include meaningful messages
- No console.log/print statements in production code (use proper logging)

### Git Practices

- Commits require explicit user request
- Descriptive commit messages
- No force pushes to main/master

## Governance

This constitution is the authoritative guide for all development decisions on this project.

**Amendment Process**:
1. Propose change with rationale
2. Document impact on existing code
3. Update constitution version (MAJOR.MINOR.PATCH)
4. Update dependent templates if affected

**Compliance**:
- All code reviews MUST verify adherence to these principles
- Violations require explicit justification in the complexity tracking section of plans
- The Simplicity First principle takes precedence when principles conflict

**Version**: 1.0.0 | **Ratified**: 2025-12-26 | **Last Amended**: 2025-12-26
