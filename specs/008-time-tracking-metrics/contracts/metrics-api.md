# API Contract: Metrics Endpoint

**Feature**: 008-time-tracking-metrics
**Service**: Task Service (port 5003)
**Date**: 2025-12-26

## Endpoint: Get Performance Metrics

### Request

```
GET /api/tasks/metrics
```

**Headers**:
| Header | Required | Description |
|--------|----------|-------------|
| Authorization | Yes | `Bearer <JWT token>` |

**Query Parameters**:
| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| days | integer | No | 30 | Number of days to include (1-365) |
| team_id | string | No | null | Filter to specific team (ObjectId) |

**Access Control**:
- Authenticated users: See metrics for their teams only
- Admins: See metrics for all teams

---

### Response

**Success (200 OK)**:

```json
{
  "team_metrics": [
    {
      "team_id": "507f1f77bcf86cd799439011",
      "team_name": "Engineering",
      "avg_cycle_time_hours": 48.5,
      "avg_active_time_hours": 12.3,
      "completed_count": 25,
      "throughput_per_day": 0.83
    },
    {
      "team_id": "507f1f77bcf86cd799439012",
      "team_name": "Design",
      "avg_cycle_time_hours": 24.0,
      "avg_active_time_hours": 8.0,
      "completed_count": 15,
      "throughput_per_day": 0.5
    }
  ],
  "assignee_metrics": [
    {
      "user_id": 1,
      "user_name": "John Doe",
      "team_id": "507f1f77bcf86cd799439011",
      "avg_cycle_time_hours": 36.0,
      "avg_active_time_hours": 8.5,
      "completed_count": 10
    },
    {
      "user_id": 2,
      "user_name": "Jane Smith",
      "team_id": "507f1f77bcf86cd799439011",
      "avg_cycle_time_hours": 60.0,
      "avg_active_time_hours": 16.0,
      "completed_count": 8
    }
  ],
  "throughput_trend": [
    { "date": "2025-12-20", "count": 3 },
    { "date": "2025-12-21", "count": 5 },
    { "date": "2025-12-22", "count": 2 },
    { "date": "2025-12-23", "count": 4 },
    { "date": "2025-12-24", "count": 1 },
    { "date": "2025-12-25", "count": 0 },
    { "date": "2025-12-26", "count": 2 }
  ],
  "period_days": 30,
  "generated_at": "2025-12-26T12:00:00Z"
}
```

**Response Fields**:

| Field | Type | Description |
|-------|------|-------------|
| team_metrics | array | Aggregated metrics per team |
| team_metrics[].team_id | string | Team ObjectId |
| team_metrics[].team_name | string | Team display name |
| team_metrics[].avg_cycle_time_hours | float | Average hours from assignment to completion |
| team_metrics[].avg_active_time_hours | float | Average hours from IN_PROGRESS to completion |
| team_metrics[].completed_count | integer | Number of completed tasks in period |
| team_metrics[].throughput_per_day | float | completed_count / period_days |
| assignee_metrics | array | Aggregated metrics per user per team |
| assignee_metrics[].user_id | integer | PostgreSQL User.id |
| assignee_metrics[].user_name | string | User display name |
| assignee_metrics[].team_id | string | Team context |
| assignee_metrics[].avg_cycle_time_hours | float | Average hours from assignment to completion |
| assignee_metrics[].avg_active_time_hours | float | Average hours from IN_PROGRESS to completion |
| assignee_metrics[].completed_count | integer | Number of completed tasks in period |
| throughput_trend | array | Daily completion counts for trend chart |
| throughput_trend[].date | string | Date in YYYY-MM-DD format |
| throughput_trend[].count | integer | Tasks completed on that date |
| period_days | integer | Number of days in the query period |
| generated_at | string | ISO 8601 timestamp when metrics were calculated |

---

### Error Responses

**401 Unauthorized**:
```json
{
  "error": "Missing or invalid token"
}
```

**400 Bad Request**:
```json
{
  "error": "days must be between 1 and 365"
}
```

**404 Not Found** (when team_id specified but not found):
```json
{
  "error": "Team not found"
}
```

---

## Modified Endpoints

### Task Status Update

**Existing Endpoint**: `PUT /api/tasks/:id/status`

**Additional Behavior**:
- When status changes to `IN_PROGRESS`: Set `started_at` to current UTC time
- When status changes to `DONE`: Set `completed_at` to current UTC time
- When status changes FROM `DONE`: Clear `completed_at`
- When status changes FROM `IN_PROGRESS` to `TODO`: Clear `started_at`

**Response Change**: Include new timestamp fields in response:
```json
{
  "id": "...",
  "title": "...",
  "status": "DONE",
  "assigned_at": "2025-12-24T10:00:00Z",
  "started_at": "2025-12-25T09:00:00Z",
  "completed_at": "2025-12-26T14:30:00Z",
  "cycle_time_hours": 52.5,
  "active_time_hours": 29.5,
  ...
}
```

---

### Task Assignment

**Existing Endpoint**: `PUT /api/tasks/:id/assign`

**Additional Behavior**:
- When `assignee_id` is set (was null or different): Set `assigned_at` to current UTC time
- When `assignee_id` is cleared (set to null): Clear `assigned_at`

**Response Change**: Include `assigned_at` in response.

---

### Task Create

**Existing Endpoint**: `POST /api/tasks/`

**Additional Behavior**:
- If `assignee_id` is provided at creation: Set `assigned_at` to current UTC time
- Otherwise: `assigned_at` remains null

---

## Notes

- All timestamps are in UTC (ISO 8601 format)
- Metrics exclude tasks where `completed_at` is null
- Tasks completed before this feature (no timestamps) are excluded from calculations
- `avg_*` fields return `null` if no completed tasks exist in period
- `throughput_trend` returns last N days based on `days` parameter (max 90 for trend data)
