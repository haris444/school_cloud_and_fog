# API Contracts: Live Updates with Redis Pub/Sub & SSE

**Feature**: 009-live-updates
**Date**: 2025-12-26

## New SSE Endpoint

### GET /api/tasks/events

Server-Sent Events endpoint for receiving real-time updates.

**Headers**:
```
Accept: text/event-stream
Authorization: Bearer <jwt_token>
```

**Response**:
```
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
```

**Event Format**:
```
data: {"type":"task","action":"created","payload":{...},"user_id":3,"timestamp":"..."}

data: {"type":"comment","action":"deleted","payload":{...},"user_id":5,"timestamp":"..."}
```

**Connection Behavior**:
- Connection stays open indefinitely
- Server sends events as they occur
- Client auto-reconnects on disconnect
- Heartbeat every 30 seconds (`:keepalive\n\n`)

---

## Modified Endpoints (Event Publishing)

All existing CRUD endpoints will publish events after successful operations:

### Task Service

| Endpoint | Event Published |
|----------|-----------------|
| POST /tasks | `{type: "task", action: "created", ...}` |
| PUT /tasks/:id | `{type: "task", action: "updated", ...}` |
| PUT /tasks/:id/status | `{type: "task", action: "updated", ...}` |
| DELETE /tasks/:id | `{type: "task", action: "deleted", ...}` |
| POST /tasks/:id/comments | `{type: "comment", action: "created", ...}` |
| DELETE /tasks/:id/comments/:cid | `{type: "comment", action: "deleted", ...}` |

### Team Service

| Endpoint | Event Published |
|----------|-----------------|
| POST /teams | `{type: "team", action: "created", ...}` |
| PUT /teams/:id | `{type: "team", action: "updated", ...}` |
| DELETE /teams/:id | `{type: "team", action: "deleted", ...}` |
| POST /teams/:id/projects | `{type: "project", action: "created", ...}` |
| POST /teams/:id/members | `{type: "member", action: "added", ...}` |
| DELETE /teams/:id/members/:uid | `{type: "member", action: "removed", ...}` |

---

## Nginx Configuration Addition

```nginx
# SSE endpoint - must disable buffering
location /api/tasks/events {
    proxy_pass http://task-service:5000/events;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header Connection '';
    proxy_buffering off;
    proxy_cache off;
    proxy_read_timeout 86400s;
    chunked_transfer_encoding off;
}
```

---

## Event Payload Examples

### Task Created
```json
{
  "type": "task",
  "action": "created",
  "payload": {
    "id": "676e1234abcd5678ef901234",
    "title": "New Task",
    "description": "Task description",
    "status": "TODO",
    "priority": "MEDIUM",
    "project_id": "676e5678abcd1234ef905678",
    "assignee_id": 5
  },
  "user_id": 3,
  "timestamp": "2025-12-26T14:30:00.000Z"
}
```

### Comment Added
```json
{
  "type": "comment",
  "action": "created",
  "payload": {
    "id": "676eabcd1234567890abcdef",
    "task_id": "676e1234abcd5678ef901234",
    "text": "This is a comment",
    "author_id": 5
  },
  "user_id": 5,
  "timestamp": "2025-12-26T14:35:00.000Z"
}
```

### Team Member Added
```json
{
  "type": "member",
  "action": "added",
  "payload": {
    "team_id": "676e9999abcd1234ef909999",
    "user_id": 8,
    "role": "MEMBER"
  },
  "user_id": 2,
  "timestamp": "2025-12-26T14:40:00.000Z"
}
```
