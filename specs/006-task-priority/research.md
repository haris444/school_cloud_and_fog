# Research: Task Priority Enhancement

**Feature**: 006-task-priority
**Date**: 2025-12-26

## Decision 1: Priority Field Implementation

**Decision**: Use StringField with choices constraint for priority values.

**Rationale**: MongoEngine's StringField with choices parameter provides built-in validation at the model level. This is consistent with how status is already implemented in the Task model.

**Alternatives Considered**:
- IntField with mapping (1=LOW, 2=MEDIUM, 3=HIGH) - Rejected: Less readable in database, requires mapping logic
- EnumField - Rejected: Not built into MongoEngine, requires custom implementation

## Decision 2: Priority Values

**Decision**: Use string values: 'LOW', 'MEDIUM', 'HIGH'

**Rationale**:
- Matches existing pattern for status ('TODO', 'IN_PROGRESS', 'DONE')
- Human-readable in database and API
- Simple to filter and display

**Alternatives Considered**:
- Numeric (1, 2, 3) - Rejected: Less readable
- P1/P2/P3 - Rejected: Inverted meaning (P1 is typically highest priority, could confuse)

## Decision 3: Default Priority

**Decision**: Default to 'MEDIUM' when not specified.

**Rationale**: Medium is a safe default - not urgent but not ignorable. Matches spec requirement FR-002.

## Decision 4: created_by Field Implementation

**Decision**: Use IntField to store user_id, set automatically on creation.

**Rationale**:
- Matches existing pattern for assignee_id
- User ID is stable even if username changes
- Display name resolved at view time (frontend or API enrichment)

**Alternatives Considered**:
- Store username - Rejected: Would become stale if user updates their name
- Reference document - Rejected: Cross-service, unnecessary complexity

## Decision 5: Immutability of created_by

**Decision**: Set created_by only on task creation, ignore in updates.

**Rationale**: The creator is a historical fact that shouldn't change. Spec requirement FR-007 explicitly requires immutability.

**Implementation**: Simply don't check for 'created_by' in the update endpoint.

## Decision 6: Priority Filter Implementation

**Decision**: Add `priority` query parameter to existing list endpoints.

**Rationale**:
- Consistent with existing status and assignee_id filters
- Can be combined with other filters
- Simple query parameter approach

**Implementation Notes**:
- GET `/` - Add priority filter
- GET `/my-tasks` - Add priority filter
- Validate priority value is one of LOW, MEDIUM, HIGH
