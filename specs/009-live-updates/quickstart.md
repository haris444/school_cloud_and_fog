# Quickstart: Live Updates with Redis Pub/Sub & SSE

**Feature**: 009-live-updates
**Date**: 2025-12-26

## Prerequisites

- Docker environment running (`docker-compose up`)
- Redis container running (added in this feature)
- Frontend accessible at http://localhost:3000
- At least 2 user accounts for testing (to simulate multiple users)

## Testing Live Updates

### Test 1: Instant Task Updates (US1 - P1)

**Setup**:
1. Open browser window A, log in as User A
2. Open browser window B (incognito or different browser), log in as User B
3. Both users navigate to the same project's task board

**Test Steps**:
1. In Window A: Create a new task
2. **Expected**: Window B shows the new task within 1 second (no refresh needed)

3. In Window B: Change the task status to IN_PROGRESS
4. **Expected**: Window A shows the task move to IN_PROGRESS column instantly

5. In Window A: Delete the task
6. **Expected**: Window B no longer shows the task instantly

### Test 2: Instant Comment Updates (US2 - P2)

**Setup**:
1. Both users open the same task detail page

**Test Steps**:
1. In Window A: Add a comment "Hello from User A"
2. **Expected**: Window B shows the new comment within 1 second

3. In Window B: Add a reply "Reply from User B"
4. **Expected**: Window A shows both comments instantly

### Test 3: Team/Project Updates (US3 - P3)

**Setup**:
1. Open team management page in both windows

**Test Steps**:
1. In Window A: Add a new team member
2. **Expected**: Window B shows updated team member list instantly

3. In Window B: Create a new project
4. **Expected**: Window A shows the new project instantly

### Test 4: Visual Notifications (US4 - P2)

**Test Steps**:
1. Open task board in Window A
2. In Window B: Create a new task
3. **Expected**: Window A shows a toast notification (e.g., "Task created by User B")
4. **Expected**: Toast auto-dismisses after 3 seconds

### Test 5: SSE Connection Status

**Test Steps**:
1. Open DevTools Network tab in Window A
2. Log in and navigate to task board
3. **Expected**: See `/api/tasks/events` connection (EventSource/SSE)
4. **Expected**: Connection type shows `text/event-stream`
5. **Expected**: Connection remains open (long-lived)

### Test 6: SSE Auto-Reconnect

**Test Steps**:
1. Open task board in Window A
2. Open DevTools Network tab
3. Restart task-service: `docker-compose restart task-service`
4. Wait 5-10 seconds
5. **Expected**: SSE connection auto-reconnects (new `/events` request appears)
6. In Window B: Create a task
7. **Expected**: Window A still receives updates after reconnection

### Test 7: Redis Connection Verification

**Test Steps**:
1. Run: `docker-compose exec redis redis-cli`
2. In Redis CLI: `SUBSCRIBE pms_events`
3. In browser: Create/edit/delete a task
4. **Expected**: Redis CLI shows the event message:
   ```
   1) "message"
   2) "pms_events"
   3) "{\"type\":\"task\",\"action\":\"created\",...}"
   ```

### Test 8: Multiple Concurrent Connections

**Test Steps**:
1. Open task board in 5+ browser tabs (same or different users)
2. In one tab: Create a task
3. **Expected**: All other tabs show the update within 1 second

## Validation Checklist

- [ ] SSE connection established on login/page load
- [ ] Task creation propagates < 1 second
- [ ] Task status change propagates < 1 second
- [ ] Task deletion propagates < 1 second
- [ ] Comment addition propagates < 1 second
- [ ] Team/project changes propagate < 1 second
- [ ] Toast notification appears on updates
- [ ] Toast auto-dismisses after 3 seconds
- [ ] SSE auto-reconnects on disconnect
- [ ] Redis receives events from all services
- [ ] Multiple browser tabs all receive updates

## Common Issues

| Issue | Likely Cause | Solution |
|-------|--------------|----------|
| No updates received | SSE connection not established | Check DevTools Network for `/events` |
| SSE connection fails | Nginx buffering enabled | Verify Nginx SSE config (proxy_buffering off) |
| Events not in Redis | Publisher not configured | Check task-service/team-service redis_client |
| Reconnect loop | JWT expired during SSE | Refresh token before reconnecting |
| High latency | Redis not on same network | Verify Docker network configuration |

## Debugging Commands

```bash
# Check Redis is running
docker-compose exec redis redis-cli ping

# Monitor all Redis events
docker-compose exec redis redis-cli MONITOR

# Subscribe to events channel
docker-compose exec redis redis-cli SUBSCRIBE pms_events

# Check SSE endpoint directly
curl -N -H "Authorization: Bearer <token>" http://localhost/api/tasks/events
```
