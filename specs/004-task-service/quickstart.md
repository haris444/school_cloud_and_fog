# Quickstart: Task Service

**Feature**: 004-task-service
**Date**: 2025-12-26

## Prerequisites

1. Docker stack running: `docker-compose up -d`
2. User Service healthy with seeded admin (admin/admin123)
3. Team Service healthy with at least one team and project
4. Get admin token:
   ```bash
   curl -X POST http://localhost/api/users/login \
     -H "Content-Type: application/json" \
     -d '{"username":"admin","password":"admin123"}'
   ```

## Test Scenarios

### Scenario 1: Create Task (US1)

**Setup**: Have a project ID from Team Service

```bash
# Get projects (need a team first)
curl http://localhost/api/teams \
  -H "Authorization: Bearer $TOKEN"

# Create task in project
curl -X POST http://localhost/api/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implement login page",
    "description": "Create the login form with validation",
    "project_id": "<PROJECT_ID>",
    "due_date": "2025-12-31"
  }'
```

**Expected**: 201 Created with task object, status = "TODO"

---

### Scenario 2: Assign Task (US1)

```bash
# Assign task to team member
curl -X PUT http://localhost/api/tasks/<TASK_ID>/assign \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"assignee_id": 2}'
```

**Expected**: 200 OK with updated task showing assignee_id

---

### Scenario 3: Update Task Status (US2)

```bash
# Change status to IN_PROGRESS
curl -X PUT http://localhost/api/tasks/<TASK_ID>/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "IN_PROGRESS"}'

# Change status to DONE
curl -X PUT http://localhost/api/tasks/<TASK_ID>/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "DONE"}'
```

**Expected**: 200 OK with updated status

---

### Scenario 4: Filter Tasks (US3)

```bash
# Filter by status
curl "http://localhost/api/tasks?status=TODO" \
  -H "Authorization: Bearer $TOKEN"

# Filter by assignee
curl "http://localhost/api/tasks?assignee_id=2" \
  -H "Authorization: Bearer $TOKEN"

# Filter overdue tasks
curl "http://localhost/api/tasks?overdue=true" \
  -H "Authorization: Bearer $TOKEN"

# Combined filters
curl "http://localhost/api/tasks?status=IN_PROGRESS&assignee_id=2" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected**: 200 OK with filtered task list

---

### Scenario 5: Update Task Details (US4)

```bash
# Update title, description, due date
curl -X PUT http://localhost/api/tasks/<TASK_ID> \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated: Implement login page",
    "description": "Create login form with email/password validation",
    "due_date": "2025-12-28"
  }'
```

**Expected**: 200 OK with updated task

---

### Scenario 6: Delete Task (US4)

```bash
curl -X DELETE http://localhost/api/tasks/<TASK_ID> \
  -H "Authorization: Bearer $TOKEN"
```

**Expected**: 200 OK with deletion confirmation

---

### Scenario 7: My Tasks View (US5)

```bash
# Get all tasks assigned to current user
curl http://localhost/api/tasks/my-tasks \
  -H "Authorization: Bearer $TOKEN"

# Filter my tasks by status
curl "http://localhost/api/tasks/my-tasks?status=TODO" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected**: 200 OK with tasks assigned to authenticated user

---

### Scenario 8: Admin View All Tasks (US6)

```bash
# Admin can see all tasks
curl http://localhost/api/tasks \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# Admin filter by project
curl "http://localhost/api/tasks?project_id=<PROJECT_ID>" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Expected**: 200 OK with all tasks (not filtered by team membership)

---

### Scenario 9: Health Check

```bash
curl http://localhost/api/tasks/health
```

**Expected**: 200 OK with `{"status":"healthy","service":"task-service","mongodb":"connected"}`

---

## Error Scenarios

### Unauthorized Access

```bash
# No token
curl http://localhost/api/tasks
# Expected: 401 Unauthorized

# Invalid token
curl http://localhost/api/tasks \
  -H "Authorization: Bearer invalid"
# Expected: 401 Unauthorized
```

### Permission Denied

```bash
# Member tries to create task (only leader can)
curl -X POST http://localhost/api/tasks \
  -H "Authorization: Bearer $MEMBER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","project_id":"<PROJECT_ID>"}'
# Expected: 403 Forbidden

# Member tries to delete task
curl -X DELETE http://localhost/api/tasks/<TASK_ID> \
  -H "Authorization: Bearer $MEMBER_TOKEN"
# Expected: 403 Forbidden
```

### Invalid Input

```bash
# Missing required field
curl -X POST http://localhost/api/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"description":"No title"}'
# Expected: 400 Bad Request

# Invalid status
curl -X PUT http://localhost/api/tasks/<TASK_ID>/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "INVALID"}'
# Expected: 400 Bad Request

# Assign to non-team-member
curl -X PUT http://localhost/api/tasks/<TASK_ID>/assign \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"assignee_id": 999}'
# Expected: 400 Bad Request "User is not a team member"
```

---

## Verification Checklist

- [ ] Task creation works with all fields
- [ ] Task creation works with minimal fields (title + project_id only)
- [ ] Task assignment validates team membership
- [ ] Status transitions work for assignee
- [ ] Status transitions work for leader
- [ ] Filtering by status works
- [ ] Filtering by assignee works
- [ ] Filtering by overdue works
- [ ] My tasks returns only assigned tasks
- [ ] Admin can see all tasks
- [ ] Admin can modify any task
- [ ] Health endpoint returns MongoDB status
- [ ] Cascade delete works (delete project → tasks deleted)
