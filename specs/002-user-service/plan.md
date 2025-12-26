# Implementation Plan: User Service

**Branch**: `002-user-service` | **Date**: 2025-12-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-user-service/spec.md`

## Summary

Implement the User Service with PostgreSQL-backed user management, JWT authentication, and admin approval workflow. The service handles user registration, login, profile management, and admin operations including user activation/deactivation and admin privilege management.

## Technical Context

**Language/Version**: Python 3.11
**Primary Dependencies**: Flask 3.0.0, Flask-JWT-Extended, Werkzeug, psycopg2-binary, python-dotenv
**Storage**: PostgreSQL (User, TeamRole tables)
**Testing**: Manual verification via API calls (no automated tests per project requirements)
**Target Platform**: Docker container, deployable to GCP Ubuntu VM
**Project Type**: Web (microservice backend)
**Performance Goals**: Login response < 500ms, registration < 30s user experience
**Constraints**: Stateless JWT auth, LF line endings, hot reload during development
**Scale/Scope**: Supports concurrent users as defined by PostgreSQL connection limits

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Microservices Architecture | PASS | User Service is independent, owns PostgreSQL, REST API on port 5001 |
| II. API-First Design | PASS | All endpoints are REST with JSON, documented in contracts/ |
| III. Containerization | PASS | Runs in existing Docker container from Phase 0 |
| IV. Role-Based Access Control | PASS | JWT with embedded roles, admin approval workflow |
| V. Simplicity First | PASS | Direct implementation, no abstractions, no ORM |

## Project Structure

### Documentation (this feature)

```text
specs/002-user-service/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── user-api.yaml    # OpenAPI specification
└── tasks.md             # Phase 2 output (from /speckit.tasks)
```

### Source Code (repository root)

```text
user-service/
├── Dockerfile           # Already exists from Phase 0
├── requirements.txt     # Update with new dependencies
└── app/
    ├── __init__.py      # Flask app factory, routes
    ├── models.py        # User, TeamRole classes with SQL
    ├── auth.py          # JWT token creation/validation, decorators
    └── seed.py          # Admin user seeding on startup
```

**Structure Decision**: Flat module structure within app/ - no nested packages. Models use raw SQL via psycopg2 (no ORM). Auth decorators for protected routes.

## Complexity Tracking

No violations. All design choices align with constitution principles.
