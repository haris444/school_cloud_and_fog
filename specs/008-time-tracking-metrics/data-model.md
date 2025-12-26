# Data Model: Time Tracking Metrics

**Feature**: 008-time-tracking-metrics
**Date**: 2025-12-26

## Entity Changes

### Task (Extended)

**Collection**: `tasks`
**Change Type**: Add fields to existing document

#### New Fields

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `assigned_at` | DateTime | No | null | Timestamp when task was assigned to current assignee |
| `started_at` | DateTime | No | null | Timestamp when status changed to IN_PROGRESS |
| `completed_at` | DateTime | No | null | Timestamp when status changed to DONE |

#### Complete Task Schema (After Changes)

```javascript
{
  _id: ObjectId,
  title: String,           // required, max 200 chars
  description: String,     // max 2000 chars
  status: String,          // enum: 'TODO', 'IN_PROGRESS', 'DONE'
  priority: String,        // enum: 'LOW', 'MEDIUM', 'HIGH'
  project_id: String,      // ObjectId reference
  assignee_id: Integer,    // PostgreSQL User.id (nullable)
  created_by: Integer,     // PostgreSQL User.id
  due_date: Date,          // optional
  created_at: DateTime,
  updated_at: DateTime,

  // NEW TIME TRACKING FIELDS
  assigned_at: DateTime,   // NEW: when assigned to current assignee
  started_at: DateTime,    // NEW: when status → IN_PROGRESS
  completed_at: DateTime   // NEW: when status → DONE
}
```

#### Indexes

Add composite index for metrics queries:
```javascript
{ status: 1, completed_at: 1 }  // For filtering completed tasks by date
```

---

## Computed Values (Not Stored)

These values are calculated on-demand from stored timestamps:

### Cycle Time

**Formula**: `completed_at - assigned_at`
**Unit**: Hours (float)
**Null Conditions**:
- `assigned_at` is null → cycle_time is null
- `completed_at` is null → cycle_time is null

### Active Work Time

**Formula**: `completed_at - started_at`
**Unit**: Hours (float)
**Null Conditions**:
- `started_at` is null → active_time is 0 (task skipped IN_PROGRESS)
- `completed_at` is null → active_time is null

### Throughput

**Formula**: `COUNT(tasks WHERE status='DONE' AND completed_at >= start_date)`
**Unit**: Integer (count)
**Grouping**: By team_id, by assignee_id, by time period

---

## Aggregated Views (Computed, Not Stored)

### Team Metrics Aggregate

Computed via MongoDB aggregation pipeline:

| Field | Type | Description |
|-------|------|-------------|
| team_id | String | Team ObjectId |
| team_name | String | Team name (joined) |
| avg_cycle_time_hours | Float | Average hours from assignment to completion |
| avg_active_time_hours | Float | Average hours from start to completion |
| completed_count | Integer | Number of completed tasks in period |
| throughput_per_day | Float | completed_count / period_days |

### Assignee Metrics Aggregate

Computed via MongoDB aggregation pipeline:

| Field | Type | Description |
|-------|------|-------------|
| user_id | Integer | PostgreSQL User.id |
| user_name | String | User display name (from User Service) |
| team_id | String | Team context for this metric |
| avg_cycle_time_hours | Float | Average hours from assignment to completion |
| avg_active_time_hours | Float | Average hours from start to completion |
| completed_count | Integer | Number of completed tasks in period |

---

## State Transitions & Timestamp Behavior

### Assignment Changes

| Event | assigned_at Behavior |
|-------|---------------------|
| Task created with assignee | Set to current time |
| Task assigned (was null) | Set to current time |
| Task reassigned (different user) | Reset to current time |
| Task unassigned | Set to null |

### Status Changes

| Transition | started_at | completed_at |
|------------|------------|--------------|
| TODO → IN_PROGRESS | Set to current time | No change |
| TODO → DONE | No change (remains null) | Set to current time |
| IN_PROGRESS → DONE | No change | Set to current time |
| DONE → TODO | No change | Set to null |
| DONE → IN_PROGRESS | No change | Set to null |
| IN_PROGRESS → TODO | Set to null | No change |

---

## Validation Rules

1. **assigned_at** MUST be ≤ **started_at** (if both exist)
2. **started_at** MUST be ≤ **completed_at** (if both exist)
3. **assigned_at** MUST be ≤ **completed_at** (if both exist)
4. All timestamps MUST be stored in UTC
5. Historical tasks (without timestamps) MUST be excluded from metrics calculations

---

## Migration Notes

- Existing tasks will have null values for all three new fields
- No backfill of historical data (per spec assumptions)
- New fields are nullable, so no migration script needed
- Metrics calculations filter out tasks where `completed_at IS NULL`
