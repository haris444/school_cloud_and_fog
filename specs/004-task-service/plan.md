# Implementation Plan: Task Service

**Branch**: `004-task-service` | **Date**: 2025-12-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/004-task-service/spec.md`

## Summary

Implement the Task Service microservice that manages tasks within projects using MongoDB. The service provides CRUD operations for tasks, status management (TODO/IN_PROGRESS/DONE), assignment to team members, due date tracking, and filtering capabilities. Authentication is handled via JWT tokens, with team role verification done by calling the Team Service to validate project/team membership.

## Technical Context

**Language/Version**: Python 3.11
**Primary Dependencies**: Flask 3.0.0, Flask-JWT-Extended 4.6.0, mongoengine 0.29.1, pymongo 4.10.1
**Storage**: MongoDB (tasks collection, same database as Team Service)
**Testing**: Manual verification (no automated tests per user request)
**Target Platform**: Docker container, deployable to GCP Ubuntu VM
**Project Type**: Microservice (part of larger web application)
**Performance Goals**: Task lists with 100+ items load in under 2 seconds
**Constraints**: Stateless JWT authentication, no direct database sharing between services
**Scale/Scope**: Part of Project Management System with 3 backend services

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Microservices Architecture | PASS | Task Service is independent with own tasks collection in MongoDB |
| II. API-First Design | PASS | RESTful endpoints with JSON responses |
| III. Containerization with Docker | PASS | Runs in existing Docker Compose stack (skeleton exists) |
| IV. Role-Based Access Control | PASS | Admin/Leader/Member permissions enforced via JWT and Team Service |
| V. Simplicity First | PASS | MongoEngine ODM following Team Service patterns |

**Gate Status**: PASSED - All principles satisfied

## Project Structure

### Documentation (this feature)

```text
specs/004-task-service/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── task-api.yaml    # OpenAPI specification
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
task-service/
├── Dockerfile           # Already exists from Phase 0
├── requirements.txt     # Update with mongoengine, pymongo, requests
└── app/
    ├── __init__.py      # Flask app with all endpoints
    ├── db.py            # MongoDB connection initialization
    ├── models.py        # Task MongoEngine document
    ├── auth.py          # JWT verification and role checking
    └── team_client.py   # HTTP client for Team Service calls
```

**Structure Decision**: Single service directory following Team Service pattern. All endpoints in `__init__.py` for simplicity per constitution.

## Complexity Tracking

No violations to justify - implementation follows all constitution principles.

## Integration Points

### Team Service Communication

The Task Service needs to communicate with the Team Service for project and team validation:

1. **Validate project exists**: When creating a task, verify project_id is valid
2. **Get project's team**: Determine which team owns the project for permission checks
3. **Get team members**: Validate assignee is a member of the project's team
4. **Cascade delete hook**: Team Service can call Task Service to delete tasks when project deleted

**Approach**: Direct HTTP calls to Team Service (http://team-service:5000)

**PREREQUISITE**: Team Service needs these internal endpoints added:
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/internal/projects/{projectId}` | GET | Get project details including team_id |
| `/internal/projects/{projectId}/team-members` | GET | Get list of team members for project's team |

### User Service Communication

The Task Service may call User Service for:
1. **Get team members for a team**: To validate assignee (could also use Team Service)
2. **Handle member removal**: Unassign tasks when user removed from team

**Approach**: User Service already has `/internal/users/{userId}` endpoint.

**PREREQUISITE**: Need webhook or polling mechanism for member removal events. For MVP, this can be manual (leader reassigns orphaned tasks).

### JWT Token Structure

Task Service reads from JWT payload:
- `sub`: User ID (string)
- `is_admin`: Boolean for admin privileges
- `team_roles`: Array of `{team_id, role}` for authorization checks

## Key Design Decisions

1. **Project reference stored as string**: Task stores project_id as string (MongoDB ObjectId from Team Service). No foreign key enforcement.

2. **Assignee stored as integer**: References User Service user ID. Validated on assignment but not enforced at database level.

3. **Overdue calculation is runtime**: No background jobs. `is_overdue` computed when task is retrieved by comparing due_date to current date.

4. **My Tasks query**: Queries all tasks where `assignee_id` matches current user. Works across projects because all tasks are in same MongoDB collection.

5. **Cascade delete from Team Service**: When a project is deleted, Team Service calls Task Service's `/internal/tasks/project/{projectId}` to delete all tasks.

6. **Permission model**:
   - **Create task**: Team leader of project's team
   - **Update status**: Assignee OR team leader OR admin
   - **Update details**: Team leader OR admin
   - **Delete task**: Team leader OR admin
   - **View tasks**: Any team member OR admin

## Environment Variables

Task Service requires (already in docker-compose):
- `FLASK_APP=app`
- `FLASK_DEBUG=1`
- `MONGO_URI=mongodb://mongodb:27017`
- `MONGO_DB=pms`
- `JWT_SECRET_KEY=${JWT_SECRET_KEY}`

New variables to add:
- `TEAM_SERVICE_URL=http://team-service:5000`
