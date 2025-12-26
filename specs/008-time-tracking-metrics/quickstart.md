# Quickstart: Time Tracking Metrics Implementation

**Feature**: 008-time-tracking-metrics
**Date**: 2025-12-26

## Prerequisites

- Docker containers running (`docker-compose up -d`)
- Existing tasks in the system
- Admin account access for testing

## Implementation Order

### 1. Backend: Add Timestamp Fields to Task Model

**File**: `task-service/app/models.py`

```python
# Add to Task class
assigned_at = DateTimeField()    # When task was assigned
started_at = DateTimeField()     # When status → IN_PROGRESS
completed_at = DateTimeField()   # When status → DONE
```

Update `to_dict()` to include new fields and computed times.

### 2. Backend: Update Status Change Handler

**File**: `task-service/app/__init__.py`

Modify `update_task_status()` endpoint:
- Set `started_at` when status → IN_PROGRESS
- Set `completed_at` when status → DONE
- Clear timestamps on backward transitions

### 3. Backend: Update Assignment Handler

**File**: `task-service/app/__init__.py`

Modify `assign_task()` endpoint:
- Set `assigned_at` when assignee changes
- Clear `assigned_at` when unassigning

### 4. Backend: Add Metrics Endpoint

**File**: `task-service/app/__init__.py`

Add new endpoint `GET /metrics`:
- Query completed tasks with timestamps
- Aggregate by team and assignee
- Return JSON with averages and throughput

### 5. Frontend: Install Recharts

```bash
cd frontend
npm install recharts
```

### 6. Frontend: Create Chart Components

**File**: `frontend/src/components/MetricsChart.jsx`

Create reusable chart component using Recharts:
- BarChart for cycle time / active time comparison
- LineChart for throughput trend

### 7. Frontend: Update Dashboard

**File**: `frontend/src/pages/DashboardPage.jsx`

- Add metrics fetch on load
- Add 5-minute auto-refresh interval
- Render team and assignee metrics charts
- Handle "no data" state gracefully

---

## Testing Checklist

### Backend Tests

```bash
# 1. Create and assign a task
curl -X POST http://localhost/api/tasks/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Task", "project_id": "...", "assignee_id": 1}'

# Verify: assigned_at is set in response

# 2. Change status to IN_PROGRESS
curl -X PUT http://localhost/api/tasks/{id}/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "IN_PROGRESS"}'

# Verify: started_at is set in response

# 3. Change status to DONE
curl -X PUT http://localhost/api/tasks/{id}/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "DONE"}'

# Verify: completed_at is set, cycle_time_hours and active_time_hours calculated

# 4. Fetch metrics
curl http://localhost/api/tasks/metrics \
  -H "Authorization: Bearer $TOKEN"

# Verify: team_metrics and assignee_metrics contain the completed task
```

### Frontend Tests

1. Navigate to Dashboard
2. Verify charts display (or "No data" message if no completed tasks)
3. Complete a task via UI
4. Wait 5 minutes or manually refresh
5. Verify charts update with new data

### Edge Case Tests

1. **Skip IN_PROGRESS**: Create task, assign, change directly to DONE
   - Verify: `active_time_hours` is 0 or null, `cycle_time_hours` is calculated

2. **Reopen task**: Change DONE task back to IN_PROGRESS
   - Verify: `completed_at` is cleared

3. **Reassign task**: Change assignee while task is in progress
   - Verify: `assigned_at` is updated to new time

---

## Key Files Summary

| File | Changes |
|------|---------|
| `task-service/app/models.py` | Add 3 DateTimeField, update to_dict() |
| `task-service/app/__init__.py` | Update status/assign handlers, add /metrics endpoint |
| `frontend/package.json` | Add recharts dependency |
| `frontend/src/components/MetricsChart.jsx` | New file - chart component |
| `frontend/src/pages/DashboardPage.jsx` | Add metrics fetch, charts, auto-refresh |
| `frontend/src/services/api.js` | Add fetchMetrics() function |

---

## Common Issues

### Charts not displaying
- Check browser console for errors
- Verify `/api/tasks/metrics` returns data
- Ensure recharts is installed: `npm list recharts`

### Timestamps not being set
- Check task-service logs: `docker-compose logs -f task-service`
- Verify status/assign endpoint code is updated
- Check MongoDB document directly via `mongosh`

### Metrics returning empty
- Ensure tasks have `completed_at` set (complete a task after deployment)
- Check `days` parameter covers the completion dates
- Verify user has access to the team (non-admin sees only their teams)
