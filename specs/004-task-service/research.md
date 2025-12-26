# Research: Task Service

**Feature**: 004-task-service
**Date**: 2025-12-26

## Overview

This document captures technical decisions for the Task Service. Most patterns are already established from the Team Service implementation, so this research focuses on task-specific considerations.

---

## Decision 1: Task Storage in Same MongoDB Database

**Decision**: Store tasks in the same MongoDB database (`pms`) as teams and projects, in a separate `tasks` collection.

**Rationale**:
- Simplifies deployment (single MongoDB instance)
- Follows constitution's "Simplicity First" principle
- Tasks reference projects via string ID, not MongoDB references (loosely coupled)
- No cross-collection joins needed; project validation done via Team Service API

**Alternatives Considered**:
- Separate MongoDB database for tasks → Rejected: Unnecessary complexity for this scale
- Embedded tasks in Project documents → Rejected: Would couple Team and Task services at database level

---

## Decision 2: Assignee Validation Approach

**Decision**: Validate assignee is a team member by calling Team Service API, not by direct database access.

**Rationale**:
- Maintains service independence (no shared database access)
- Team Service is source of truth for team membership
- Follows established inter-service communication pattern

**Alternatives Considered**:
- Cache team membership in Task Service → Rejected: Stale data issues, added complexity
- Skip validation, trust frontend → Rejected: Security risk, bad data integrity

---

## Decision 3: Overdue Calculation

**Decision**: Calculate `is_overdue` at runtime when retrieving tasks, not stored in database.

**Rationale**:
- No background jobs or cron required
- Always accurate (no stale overdue flags)
- Simple implementation: `is_overdue = due_date and due_date < datetime.utcnow().date()`

**Alternatives Considered**:
- Background job to update overdue flag daily → Rejected: Over-engineering for MVP
- Store overdue as field, update on every read → Rejected: Unnecessary writes

---

## Decision 4: Cross-Service Cascade Delete

**Decision**: Team Service calls Task Service internal endpoint to delete tasks when a project is deleted.

**Rationale**:
- Team Service owns project lifecycle
- Task Service exposes `/internal/tasks/project/{projectId}` DELETE endpoint
- Synchronous call ensures consistency

**Alternatives Considered**:
- Event-driven (message queue) → Rejected: Infrastructure complexity for MVP
- Orphaned task cleanup job → Rejected: Delayed cleanup, data inconsistency

---

## Decision 5: My Tasks Query Performance

**Decision**: Use MongoDB index on `assignee_id` field for efficient "my tasks" queries.

**Rationale**:
- Most common query will be "show my tasks"
- Index on single field is simple and effective
- Compound index with status for filtered queries

**Implementation**:
```python
meta = {
    'collection': 'tasks',
    'indexes': [
        'project_id',
        'assignee_id',
        ('assignee_id', 'status'),  # Compound for filtered my-tasks
    ]
}
```

---

## Decision 6: Permission Checking Pattern

**Decision**: Permission checks done in endpoint handlers, not decorators (different from Team Service).

**Rationale**:
- Task permissions depend on context (assignee, project's team leader, admin)
- Cannot determine permission from JWT alone; need to check task ownership
- Pattern: Fetch task → check user relationship → allow/deny

**Flow**:
1. Decode JWT to get user_id, is_admin, team_roles
2. Fetch task and its project_id
3. Get project's team_id from Team Service
4. Check if user is: assignee, leader of that team, or admin
5. Allow or reject based on operation type

---

## Technology Confirmations

| Component | Choice | Reason |
|-----------|--------|--------|
| ODM | MongoEngine 0.29.1 | Matches Team Service |
| HTTP Client | requests | Matches Team Service pattern |
| JWT | PyJWT 2.8.0 | Matches Team Service |
| Date handling | datetime (stdlib) | No external dependency needed |

---

## Open Items (Resolved)

1. ~~How to handle member removal events~~ → MVP: Manual reassignment by leader. Orphaned tasks show "Unassigned".

2. ~~Filter by overdue~~ → Computed field in response, filter done in MongoDB query with `due_date < today`.

3. ~~Task ordering~~ → Default order by created_at descending. No priority field in MVP.
