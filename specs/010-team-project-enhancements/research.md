# Research: Team & Project Management Enhancements

**Feature**: 010-team-project-enhancements
**Date**: 2025-12-27

## Overview

This feature extends existing functionality with minimal new patterns. Research focuses on understanding current implementations to ensure consistency.

---

## Decision 1: Self-Removal Endpoint Location

**Decision**: Add `DELETE /api/teams/<team_id>/leave` endpoint in team-service

**Rationale**:
- Follows existing pattern of member management endpoints in team-service
- Team-service already handles member removal via `DELETE /<team_id>/members/<user_id>`
- Self-removal is a special case that uses the current user's ID from JWT

**Alternatives Considered**:
- User-service endpoint: Rejected - team membership is managed by team-service
- Frontend-only (call existing remove endpoint): Rejected - needs explicit "leave" semantics for clarity

---

## Decision 2: Leadership Promotion Endpoint

**Decision**: Use existing `PUT /<team_id>/members/<user_id>/role` endpoint with role="LEADER"

**Rationale**:
- Endpoint already exists and supports role changes
- "Make Leader" in UI simply calls this with LEADER role
- No new backend code needed for core functionality

**Alternatives Considered**:
- New dedicated "promote" endpoint: Rejected - existing endpoint sufficient
- Transfer leadership (replace): Rejected - spec says "add" not "transfer"

---

## Decision 3: Orphaned Project Representation

**Decision**: Set `team` field to `null` on Project document when team is deleted

**Rationale**:
- MongoDB handles null references cleanly
- Simple query: `Project.objects(team=None)` finds orphaned projects
- No schema changes needed - team is already optional in MongoEngine

**Alternatives Considered**:
- Separate "orphaned" boolean flag: Rejected - redundant with null check
- Move to separate collection: Rejected - adds complexity

---

## Decision 4: Projects API Location

**Decision**: Add `/api/teams/projects` endpoint in team-service for listing all accessible projects

**Rationale**:
- Team-service already manages projects
- Can leverage existing permission checks
- Returns projects with team info included

**Alternatives Considered**:
- Task-service endpoint: Rejected - projects belong to team-service domain
- Aggregate from frontend: Rejected - permissions are server-side

---

## Decision 5: Last Leader Protection

**Decision**: Check leader count before allowing leave/removal, return 400 error if last leader

**Rationale**:
- Simple count query: `SELECT COUNT(*) FROM team_roles WHERE team_id=X AND role='LEADER'`
- Clear error message guides user to promote another member first
- Existing pattern in remove_member endpoint already checks this

**Alternatives Considered**:
- Auto-promote random member: Rejected - too risky, user should decide
- Allow teamless teams: Rejected - teams need governance

---

## Decision 6: Cascade Delete Implementation

**Decision**: Team deletion triggers synchronous cascade operations in order:
1. Orphan all projects (set team=null)
2. Remove all team_roles via user-service internal endpoint
3. Delete team document

**Rationale**:
- Synchronous ensures consistency
- Order matters: orphan projects before losing team reference
- User-service has internal endpoint for bulk role deletion

**Alternatives Considered**:
- Async with message queue: Rejected - adds complexity, not needed at this scale
- Soft delete: Rejected - out of scope per spec

---

## Technical Patterns to Follow

### Existing Patterns Identified

1. **Member management**: `team-service/app/__init__.py` lines 160-240
2. **Role changes**: `PUT /<team_id>/members/<user_id>/role` endpoint
3. **Internal service calls**: `unassign_user_tasks()` pattern in team-service
4. **Live updates**: `publish_event()` for SSE notifications
5. **Permission decorators**: `@leader_required`, `@member_required`

### Frontend Patterns

1. **API calls**: `frontend/src/services/api.js` patterns
2. **Team detail page**: `frontend/src/pages/TeamDetailPage.jsx` structure
3. **Navigation**: `frontend/src/App.jsx` routing setup
4. **Cards/Lists**: Existing component patterns in `components/`

---

## No Further Research Needed

All technical decisions resolved using existing patterns. Proceed to Phase 1 design.
