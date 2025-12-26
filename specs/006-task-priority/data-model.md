# Data Model: Task Priority Enhancement

**Feature**: 006-task-priority
**Date**: 2025-12-26

## Entity Changes

### Task (Enhanced)

The existing Task document is enhanced with two new fields.

**Collection**: `tasks` (existing)

| Field | Type | Required | Default | Notes |
|-------|------|----------|---------|-------|
| id | ObjectId | auto | - | MongoDB _id |
| title | String | yes | - | Max 200 chars |
| description | String | no | null | Max 2000 chars |
| status | String | yes | 'TODO' | Choices: TODO, IN_PROGRESS, DONE |
| **priority** | String | yes | 'MEDIUM' | **NEW** - Choices: LOW, MEDIUM, HIGH |
| project_id | String | yes | - | Reference to project |
| assignee_id | Integer | no | null | User ID of assignee |
| **created_by** | Integer | yes | - | **NEW** - User ID of creator, immutable |
| due_date | Date | no | null | YYYY-MM-DD format |
| created_at | DateTime | auto | now | Set on creation |
| updated_at | DateTime | auto | now | Updated on save |

### New Field Details

#### priority

- **Type**: StringField with choices constraint
- **Choices**: `('LOW', 'MEDIUM', 'HIGH')`
- **Default**: `'MEDIUM'`
- **Validation**: Must be one of the allowed values
- **Permissions**: Team leaders can set/update, all team members can read

#### created_by

- **Type**: IntField (stores user_id)
- **Required**: Yes (set automatically on creation)
- **Immutable**: Cannot be changed after task creation
- **Permissions**: Set automatically, visible to all team members

## Indexes

Add index for priority filtering:

```python
meta = {
    'collection': 'tasks',
    'indexes': [
        'project_id',
        'assignee_id',
        ('assignee_id', 'status'),
        'due_date',
        'priority',  # NEW
        ('project_id', 'priority'),  # NEW - for project+priority queries
    ]
}
```

## Migration

Existing tasks without priority or created_by fields:
- **priority**: Default to 'MEDIUM' (handled by model default)
- **created_by**: Leave as null for historical tasks (cannot retroactively determine creator)

No explicit migration script needed - MongoDB is schemaless and new defaults apply automatically.
