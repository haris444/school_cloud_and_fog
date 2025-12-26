# Implementation Plan: Team Service

**Branch**: `003-team-service` | **Date**: 2025-12-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/003-team-service/spec.md`

## Summary

Implement the Team Service microservice that manages teams and projects using MongoDB. The service provides CRUD operations for teams (admin-only creation/deletion), member management (leader-only), and project management within teams. Authentication is handled via JWT tokens from the User Service, with team roles stored in the User Service's PostgreSQL database.

## Technical Context

**Language/Version**: Python 3.11
**Primary Dependencies**: Flask 3.0.0, Flask-JWT-Extended 4.6.0, flask-mongoengine 1.0.0
**Storage**: MongoDB (teams and projects collections)
**Testing**: Manual verification (no automated tests per user request)
**Target Platform**: Docker container, deployable to GCP Ubuntu VM
**Project Type**: Microservice (part of larger web application)
**Performance Goals**: Support 100 teams with 50 members each without degradation
**Constraints**: Stateless JWT authentication, no direct database sharing between services
**Scale/Scope**: Part of Project Management System with 3 backend services

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Microservices Architecture | PASS | Team Service is independent with own MongoDB database |
| II. API-First Design | PASS | RESTful endpoints with JSON responses |
| III. Containerization with Docker | PASS | Runs in existing Docker Compose stack |
| IV. Role-Based Access Control | PASS | Admin/Leader/Member permissions enforced |
| V. Simplicity First | PASS | MongoEngine ODM for cleaner document operations |

**Gate Status**: PASSED - All principles satisfied

## Project Structure

### Documentation (this feature)

```text
specs/003-team-service/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── team-api.yaml    # OpenAPI specification
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
team-service/
├── Dockerfile           # Already exists from Phase 0
├── requirements.txt     # Update with flask-mongoengine
└── app/
    ├── __init__.py      # Flask app with all endpoints
    ├── models.py        # Team and Project MongoEngine documents
    └── auth.py          # JWT verification and role checking
```

**Structure Decision**: Single service directory following existing pattern from user-service. All endpoints in `__init__.py` for simplicity per constitution.

## Complexity Tracking

No violations to justify - implementation follows all constitution principles.

## Integration Points

### User Service Communication

The Team Service needs to communicate with the User Service for team role management:

1. **Add team role**: When adding a member to a team, call User Service to create TeamRole entry
2. **Remove team role**: When removing a member, call User Service to delete TeamRole entry
3. **Update team role**: When changing LEADER/MEMBER, call User Service to update TeamRole

**Approach**: Direct HTTP calls to User Service internal endpoint (http://user-service:5000)

**PREREQUISITE**: User Service needs these internal endpoints added:
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/internal/team-roles` | POST | Add user to team with role |
| `/internal/team-roles/{userId}/{teamId}` | PUT | Update user's role in team |
| `/internal/team-roles/{userId}/{teamId}` | DELETE | Remove user from team |
| `/internal/team-roles/team/{teamId}` | DELETE | Remove all roles for a team |

These endpoints will be added as part of the Team Service implementation tasks.

### JWT Token Structure

Team Service reads from JWT payload:
- `sub`: User ID (string)
- `is_admin`: Boolean for admin privileges
- `team_roles`: Array of `{team_id, role}` for authorization checks

## Key Design Decisions

1. **Team membership stored in User Service**: TeamRole table in PostgreSQL maintains the source of truth for who belongs to which team. Team Service calls User Service API to manage these.

2. **Projects cascade delete with team**: When a team is deleted, all its projects are deleted from MongoDB. Tasks (in Task Service) become orphaned and are handled separately.

3. **No caching of team roles**: Always read from JWT token for current request's permissions. Token refresh gets updated roles.

4. **MongoDB ObjectId as team_id**: The Team Service generates MongoDB ObjectIds which are stored as strings in the User Service's TeamRole table.
