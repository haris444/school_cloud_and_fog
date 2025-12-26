# Quickstart: Task Priority Enhancement

**Feature**: 006-task-priority
**Date**: 2025-12-26

## Prerequisites

- Docker containers running (user-service, team-service, task-service, nginx)
- Admin user exists and can log in
- At least one team with a project exists

## Test Scenarios

### Scenario 1: Create Task with Priority

```bash
# Login as team leader
TOKEN=$(curl -s -X POST http://localhost/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"leader@example.com","password":"password123"}' | jq -r '.access_token')

# Create task with HIGH priority
curl -X POST http://localhost/api/tasks/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Urgent task",
    "project_id": "<project_id>",
    "priority": "HIGH"
  }'

# Expected: Task created with priority: "HIGH" and created_by: <leader_id>
```

### Scenario 2: Default Priority

```bash
# Create task without specifying priority
curl -X POST http://localhost/api/tasks/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Normal task",
    "project_id": "<project_id>"
  }'

# Expected: Task created with priority: "MEDIUM" (default)
```

### Scenario 3: Update Task Priority

```bash
# Update task priority from MEDIUM to HIGH
curl -X PUT http://localhost/api/tasks/<task_id> \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"priority": "HIGH"}'

# Expected: Task updated with priority: "HIGH"
```

### Scenario 4: Filter Tasks by Priority

```bash
# Get all HIGH priority tasks
curl -X GET "http://localhost/api/tasks/?priority=HIGH" \
  -H "Authorization: Bearer $TOKEN"

# Expected: Only tasks with priority: "HIGH" returned
```

### Scenario 5: Filter My Tasks by Priority

```bash
# Get my HIGH priority tasks
curl -X GET "http://localhost/api/tasks/my-tasks?priority=HIGH" \
  -H "Authorization: Bearer $TOKEN"

# Expected: Only my assigned tasks with priority: "HIGH" returned
```

### Scenario 6: Combined Filters

```bash
# Get HIGH priority TODO tasks
curl -X GET "http://localhost/api/tasks/?priority=HIGH&status=TODO" \
  -H "Authorization: Bearer $TOKEN"

# Expected: Only tasks with priority: "HIGH" AND status: "TODO"
```

### Scenario 7: Created By is Set Automatically

```bash
# Create task and verify created_by
curl -X POST http://localhost/api/tasks/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test creator tracking",
    "project_id": "<project_id>"
  }'

# Expected: Response includes created_by: <current_user_id>
```

### Scenario 8: Created By is Immutable

```bash
# Try to update created_by (should be ignored)
curl -X PUT http://localhost/api/tasks/<task_id> \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated", "created_by": 999}'

# Expected: created_by remains unchanged (original creator)
```

### Scenario 9: Invalid Priority Rejected

```bash
# Try to create task with invalid priority
curl -X POST http://localhost/api/tasks/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Invalid priority test",
    "project_id": "<project_id>",
    "priority": "CRITICAL"
  }'

# Expected: 400 error - "Invalid priority value"
```

## Verification Checklist

- [ ] Task created with specified priority shows correct priority
- [ ] Task created without priority defaults to MEDIUM
- [ ] Priority can be updated by team leader
- [ ] Filter by priority returns only matching tasks
- [ ] Filter by priority works with other filters (status, assignee)
- [ ] created_by is automatically set on task creation
- [ ] created_by shows in task details
- [ ] created_by cannot be modified after creation
- [ ] Invalid priority values are rejected with 400 error
