# Implementation Plan: Team & Project Management Enhancements

**Branch**: `010-team-project-enhancements` | **Date**: 2025-12-27 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/010-team-project-enhancements/spec.md`

## Summary

Enhance team and project management with self-service member actions (Leave/Make Leader buttons), optional leader during team creation, cascade operations for member/team deletion, and a new Projects navigation tab with role-based visibility. Builds on existing microservices architecture with minimal changes.

## Technical Context

**Language/Version**: Python 3.11 (Backend), Node.js 20 LTS (Frontend)
**Primary Dependencies**: Flask 3.0.0, Flask-JWT-Extended, React + Vite, MongoEngine, psycopg2
**Storage**: PostgreSQL (User Service - users, team_roles), MongoDB (Team Service - teams, projects)
**Testing**: Manual testing per quickstart.md scenarios
**Target Platform**: Docker containers, deployable to GCP Ubuntu VM
**Project Type**: Web application with microservices architecture
**Performance Goals**: Page loads under 2 seconds, live updates under 2 seconds
**Constraints**: Must work with existing SSE/Redis pub-sub infrastructure
**Scale/Scope**: Extends 3 existing services (user, team, task) + frontend

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Microservices Architecture | ✅ COMPLIANT | Extends existing user-service, team-service, task-service |
| II. API-First Design | ✅ COMPLIANT | New REST endpoints follow existing patterns |
| III. Containerization | ✅ COMPLIANT | No changes to Docker configuration needed |
| IV. Role-Based Access Control | ✅ COMPLIANT | Uses existing JWT auth and role checks |
| V. Simplicity First | ✅ COMPLIANT | Minimal changes, no new services or abstractions |

**Gate Status**: PASSED - Proceed to Phase 0

## Project Structure

### Documentation (this feature)

```text
specs/010-team-project-enhancements/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── member-actions.md
│   ├── team-creation.md
│   ├── cascade-operations.md
│   └── projects-api.md
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
# Existing structure - no new directories

user-service/
└── app/
    └── __init__.py      # Add: leave team, cascade team_roles deletion

team-service/
└── app/
    └── __init__.py      # Add: optional leader, orphan projects on delete

task-service/
└── app/
    └── __init__.py      # Existing: unassign endpoint already exists

frontend/
└── src/
    ├── components/
    │   └── MemberList.jsx   # Add: Leave/Make Leader buttons
    ├── pages/
    │   ├── TeamDetailPage.jsx  # Update: member action buttons
    │   └── ProjectsPage.jsx    # NEW: Projects navigation page
    ├── services/
    │   └── api.js           # Add: new API calls
    └── App.jsx              # Add: /projects route
```

**Structure Decision**: Extend existing services with new endpoints and UI components. Only new file is `ProjectsPage.jsx`.

## Complexity Tracking

> No violations - feature follows all constitution principles.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| *None* | - | - |
