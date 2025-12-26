# Implementation Plan: Task Comments

**Branch**: `005-comment-service` | **Date**: 2025-12-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/005-comment-service/spec.md`

## Summary

Add comment functionality to the Task Service. Users can add, view, and delete text comments on tasks they have access to. Comments are stored in MongoDB with the same database as tasks. This extends the existing Task Service with a new Comment model and three new endpoints.

## Technical Context

**Language/Version**: Python 3.11
**Primary Dependencies**: Flask 3.0.0, flask-mongoengine 1.0.0, PyJWT (existing task-service stack)
**Storage**: MongoDB (same `pms` database as tasks)
**Testing**: Manual API testing via curl (no automated tests per project convention)
**Target Platform**: Docker container (task-service)
**Project Type**: Web application (microservices)
**Performance Goals**: Comments load within 1 second
**Constraints**: Comment text 1-2000 characters
**Scale/Scope**: Hundreds of comments per task maximum

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Microservices | ✅ PASS | Adding to existing Task Service, not creating new service |
| II. API-First | ✅ PASS | REST endpoints under `/tasks/{taskId}/comments` |
| III. Containerization | ✅ PASS | Same task-service container, no changes to docker-compose |
| IV. RBAC | ✅ PASS | Team membership required; leaders/admins can delete any |
| V. Simplicity | ✅ PASS | Simple CRUD operations, no over-engineering |

**Gate Result**: PASS - No violations, proceed with implementation.

## Project Structure

### Documentation (this feature)

```text
specs/005-comment-service/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── comment-api.yaml
└── tasks.md             # Phase 2 output (from /speckit.tasks)
```

### Source Code (repository root)

```text
task-service/
├── app/
│   ├── __init__.py      # Add comment endpoints here
│   ├── models.py        # Add Comment model here
│   ├── auth.py          # Existing (no changes)
│   ├── db.py            # Existing (no changes)
│   └── team_client.py   # Existing (no changes)
├── requirements.txt     # Existing (no changes)
└── Dockerfile           # Existing (no changes)
```

**Structure Decision**: Extend existing task-service files. Comment model added to models.py, endpoints added to __init__.py. No new files required.

## Complexity Tracking

> No violations - table not needed.
