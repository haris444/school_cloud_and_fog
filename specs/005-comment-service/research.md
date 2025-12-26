# Research: Task Comments

**Feature**: 005-comment-service
**Date**: 2025-12-26

## Overview

This feature extends the existing Task Service with comment functionality. No new technologies or significant architectural decisions required - we reuse the existing patterns from Task Service.

## Decision 1: Comment Storage

**Decision**: Store comments in MongoDB as a separate collection within the same database

**Rationale**:
- Consistent with existing Task Service architecture
- MongoEngine ODM already configured
- Comments have a simple document structure (text, author, timestamp)
- Easy to query comments by task_id with index

**Alternatives Considered**:
- Embedded documents in Task: Rejected - would complicate task queries and hit 16MB document limit
- Separate microservice: Rejected - over-engineering for simple CRUD, violates constitution simplicity principle

## Decision 2: Comment-Task Relationship

**Decision**: Store task_id as string reference in Comment document, cascade delete via application code

**Rationale**:
- Matches existing pattern (Task stores project_id as string)
- MongoEngine doesn't enforce foreign keys, so cascade delete handled in code
- When task is deleted, delete all comments with that task_id

**Alternatives Considered**:
- MongoDB references ($ref): Rejected - adds complexity without benefit
- Database triggers: Rejected - MongoDB doesn't support triggers natively

## Decision 3: Permission Model

**Decision**: Reuse existing permission helper functions from Task Service

**Rationale**:
- `can_user_access_project()` already validates team membership
- `is_user_leader_for_project()` already checks leader status
- Comment permissions follow same pattern: team members can add/view, leaders can delete any

**Alternatives Considered**:
- New permission system: Rejected - unnecessary duplication
- Comment-specific roles: Rejected - over-engineering

## Decision 4: API Design

**Decision**: Nest comment endpoints under tasks: `/{taskId}/comments`

**Rationale**:
- RESTful - comments are a sub-resource of tasks
- Natural URL structure for frontend consumption
- Consistent with REST conventions

**Alternatives Considered**:
- Top-level `/comments` endpoint: Rejected - comments only exist in context of tasks
- GraphQL: Rejected - project uses REST exclusively

## No Outstanding Clarifications

All decisions resolved. Ready for Phase 1 design.
