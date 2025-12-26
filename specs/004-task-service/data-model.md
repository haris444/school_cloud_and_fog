# Data Model: Task Service

**Feature**: 004-task-service
**Date**: 2025-12-26

## Entities

### Task

Represents a work item within a project.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | MongoDB document ID |
| `title` | String | Yes | Task title (max 200 chars) |
| `description` | String | No | Task description (max 2000 chars) |
| `status` | String | Yes | One of: TODO, IN_PROGRESS, DONE |
| `project_id` | String | Yes | Reference to project (ObjectId as string) |
| `assignee_id` | Integer | No | Reference to user ID (null = unassigned) |
| `due_date` | Date | No | Optional due date (date only, no time) |
| `created_at` | DateTime | Auto | Timestamp when task was created |
| `updated_at` | DateTime | Auto | Timestamp when task was last modified |

### Computed Fields (not stored)

| Field | Type | Description |
|-------|------|-------------|
| `is_overdue` | Boolean | True if due_date exists and is before today |
| `project_name` | String | Fetched from Team Service when needed |
| `assignee_name` | String | Fetched from User Service when needed |

## Relationships

```
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│  User Service │         │ Team Service │         │ Task Service │
│              │         │              │         │              │
│  ┌────────┐  │         │  ┌────────┐  │         │  ┌────────┐  │
│  │  User  │  │◄────────│  │  Team  │  │         │  │  Task  │  │
│  └────────┘  │         │  └────────┘  │         │  └────────┘  │
│       ▲      │         │       │      │         │       │      │
│       │      │         │       ▼      │         │       │      │
│  ┌────────┐  │         │  ┌────────┐  │◄────────│       │      │
│  │TeamRole│  │         │  │Project │  │         │       │      │
│  └────────┘  │         │  └────────┘  │         │       │      │
└──────────────┘         └──────────────┘         └──────────────┘
                                                         │
                              assignee_id ───────────────┘
                              project_id ────────────────┘
```

## Status Transitions

```
┌──────┐    start     ┌─────────────┐    complete    ┌──────┐
│ TODO │ ───────────► │ IN_PROGRESS │ ─────────────► │ DONE │
└──────┘              └─────────────┘                └──────┘
    ▲                       │                            │
    │                       │                            │
    └───────────────────────┴────────────────────────────┘
                    (any transition allowed)
```

**Note**: All status transitions are allowed. There is no enforced workflow (e.g., cannot go from TODO directly to DONE is NOT enforced).

## Indexes

| Index | Fields | Purpose |
|-------|--------|---------|
| Primary | `_id` | Default MongoDB index |
| Project | `project_id` | List tasks by project |
| Assignee | `assignee_id` | "My tasks" query |
| Compound | `assignee_id, status` | Filtered "my tasks" |
| Due Date | `due_date` | Overdue queries |

## Validation Rules

1. **Title**: Required, 1-200 characters, trimmed whitespace
2. **Description**: Optional, max 2000 characters
3. **Status**: Must be one of: `TODO`, `IN_PROGRESS`, `DONE`
4. **Project ID**: Required, must be valid MongoDB ObjectId format
5. **Assignee ID**: Optional, if provided must be positive integer
6. **Due Date**: Optional, if provided must be valid date (can be past)

## Sample Document

```json
{
  "_id": ObjectId("507f1f77bcf86cd799439011"),
  "title": "Implement user authentication",
  "description": "Add JWT-based authentication to the API endpoints",
  "status": "IN_PROGRESS",
  "project_id": "507f1f77bcf86cd799439022",
  "assignee_id": 2,
  "due_date": ISODate("2025-12-31"),
  "created_at": ISODate("2025-12-26T10:00:00Z"),
  "updated_at": ISODate("2025-12-26T14:30:00Z")
}
```

## API Response Format

```json
{
  "id": "507f1f77bcf86cd799439011",
  "title": "Implement user authentication",
  "description": "Add JWT-based authentication to the API endpoints",
  "status": "IN_PROGRESS",
  "project_id": "507f1f77bcf86cd799439022",
  "assignee_id": 2,
  "due_date": "2025-12-31",
  "is_overdue": false,
  "created_at": "2025-12-26T10:00:00",
  "updated_at": "2025-12-26T14:30:00"
}
```
