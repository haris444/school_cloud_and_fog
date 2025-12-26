# Research: Live Updates with Redis Pub/Sub & SSE

**Feature**: 009-live-updates
**Date**: 2025-12-26

## Research Questions

### 1. Redis Pub/Sub for Python/Flask

**Decision**: Use `redis-py` library with native Pub/Sub support

**Rationale**:
- Official Redis client for Python
- Simple API: `publish(channel, message)` and `subscribe(channel)`
- No additional dependencies beyond `redis`
- Works well with Flask

**Implementation Notes**:
```python
import redis
import json

r = redis.Redis(host='redis', port=6379, decode_responses=True)

# Publisher
def publish_event(event_type, data):
    event = {'type': event_type, 'data': data, 'timestamp': datetime.utcnow().isoformat()}
    r.publish('pms_events', json.dumps(event))

# Subscriber (for SSE)
def subscribe_events():
    pubsub = r.pubsub()
    pubsub.subscribe('pms_events')
    for message in pubsub.listen():
        if message['type'] == 'message':
            yield message['data']
```

### 2. Server-Sent Events (SSE) in Flask

**Decision**: Use Flask's `Response` with generator and `text/event-stream` content type

**Rationale**:
- No additional library needed
- Native browser support via `EventSource`
- Simple implementation
- Works through Nginx with proper config

**Implementation Notes**:
```python
from flask import Response

@app.route('/events')
def sse_events():
    def generate():
        pubsub = redis.pubsub()
        pubsub.subscribe('pms_events')
        for message in pubsub.listen():
            if message['type'] == 'message':
                yield f"data: {message['data']}\n\n"

    return Response(generate(), mimetype='text/event-stream',
                    headers={'Cache-Control': 'no-cache',
                             'Connection': 'keep-alive'})
```

### 3. Nginx Configuration for SSE

**Decision**: Add SSE-specific headers and disable buffering

**Rationale**:
- SSE requires streaming responses
- Nginx buffers by default which breaks SSE
- Need to disable proxy buffering

**Implementation Notes**:
```nginx
location /api/tasks/events {
    proxy_pass http://task-service:5000/events;
    proxy_http_version 1.1;
    proxy_set_header Connection '';
    proxy_buffering off;
    proxy_cache off;
    chunked_transfer_encoding off;
}
```

### 4. Frontend EventSource API

**Decision**: Use native `EventSource` API with reconnection handling

**Rationale**:
- Built into all modern browsers
- Automatic reconnection on disconnect
- Simple API

**Implementation Notes**:
```javascript
const eventSource = new EventSource('/api/tasks/events');

eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  // Handle update
};

eventSource.onerror = () => {
  // Auto-reconnects by default
};

// Cleanup
eventSource.close();
```

### 5. Event Schema Design

**Decision**: Use typed events with action and payload

**Schema**:
```json
{
  "type": "task",
  "action": "created|updated|deleted",
  "payload": {
    "id": "...",
    "project_id": "...",
    ...
  },
  "user_id": 123,
  "timestamp": "2025-12-26T12:00:00Z"
}
```

**Event Types**:
- `task` - Task CRUD operations
- `comment` - Comment add/delete
- `team` - Team CRUD
- `project` - Project CRUD
- `member` - Team member add/remove

### 6. Redis Channel Strategy

**Decision**: Single channel for all events with type filtering on client

**Rationale**:
- Simpler implementation
- Client filters by event type and project/team scope
- Avoids channel management complexity

**Channel**: `pms_events`

## Summary

The implementation will:
1. Add Redis container to docker-compose
2. Create redis_client.py helper in each service
3. Publish events from Task/Team service endpoints
4. Add SSE endpoint in Task Service
5. Configure Nginx for SSE streaming
6. Create EventSource hook in frontend
7. Distribute events via React Context
8. Show toast notifications on updates
