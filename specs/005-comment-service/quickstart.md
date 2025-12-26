# Quickstart: Task Comments

**Feature**: 005-comment-service
**Date**: 2025-12-26

## Prerequisites

- Docker stack running (`docker-compose up -d`)
- Valid JWT token from login
- At least one task exists

## Test Scenarios

### Setup: Get Auth Token

```bash
# Login as admin
TOKEN=$(curl -s -X POST http://localhost/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}' | jq -r '.access_token')

echo $TOKEN
```

### Scenario 1: Add Comment to Task (US1)

```bash
# Get a task ID first
TASK_ID=$(curl -s http://localhost/api/tasks/ \
  -H "Authorization: Bearer $TOKEN" | jq -r '.[0].id')

# Add a comment
curl -X POST "http://localhost/api/tasks/$TASK_ID/comments" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"text": "This is my first comment on this task."}'
```

**Expected**: 201 Created with comment object including id, author_id, text, created_at

### Scenario 2: List Comments on Task (US2)

```bash
# List all comments for a task
curl -s "http://localhost/api/tasks/$TASK_ID/comments" \
  -H "Authorization: Bearer $TOKEN" | jq
```

**Expected**: 200 OK with array of comments in chronological order

### Scenario 3: Delete Own Comment (US3)

```bash
# Get comment ID from previous response
COMMENT_ID="<comment_id_from_above>"

# Delete own comment
curl -X DELETE "http://localhost/api/tasks/$TASK_ID/comments/$COMMENT_ID" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected**: 200 OK with `{"message": "Comment deleted successfully"}`

### Scenario 4: Leader Deletes Any Comment (US4)

```bash
# As team leader, delete another user's comment
curl -X DELETE "http://localhost/api/tasks/$TASK_ID/comments/$COMMENT_ID" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected**: 200 OK (leaders can delete any comment in their team)

### Scenario 5: Validation Error - Empty Comment

```bash
curl -X POST "http://localhost/api/tasks/$TASK_ID/comments" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"text": ""}'
```

**Expected**: 400 Bad Request with error message

### Scenario 6: Validation Error - Comment Too Long

```bash
# Generate 2001 character string
LONG_TEXT=$(python -c "print('x' * 2001)")

curl -X POST "http://localhost/api/tasks/$TASK_ID/comments" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"text\": \"$LONG_TEXT\"}"
```

**Expected**: 400 Bad Request with error about max length

### Scenario 7: Access Denied - Not Team Member

```bash
# Login as user not in the task's team
# Try to add comment
curl -X POST "http://localhost/api/tasks/$TASK_ID/comments" \
  -H "Authorization: Bearer $OTHER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"text": "Should fail"}'
```

**Expected**: 403 Forbidden

## Verification Checklist

- [ ] Comments can be added to tasks
- [ ] Comments display author_id and created_at
- [ ] Comments list in chronological order (oldest first)
- [ ] Users can delete their own comments
- [ ] Leaders can delete any comment in their team
- [ ] Admins can delete any comment
- [ ] Empty/too-long comments are rejected
- [ ] Non-team-members cannot add/view comments
