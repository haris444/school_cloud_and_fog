# Data Model: Live Updates with Redis Pub/Sub & SSE

**Feature**: 009-live-updates
**Date**: 2025-12-26

## Overview

This feature uses Redis Pub/Sub for event broadcasting - no persistent database changes required. Events are transient messages that flow through Redis and are delivered to connected SSE clients.

## Event Schema

All events follow this structure:

```json
{
  "type": "task|comment|team|project|member",
  "action": "created|updated|deleted",
  "payload": { ... },
  "user_id": 123,
  "timestamp": "2025-12-26T12:00:00.000Z"
}
```

### Task Events

```json
{
  "type": "task",
  "action": "created",
  "payload": {
    "id": "507f1f77bcf86cd799439011",
    "title": "Task title",
    "status": "TODO",
    "project_id": "507f1f77bcf86cd799439022",
    "assignee_id": 5
  },
  "user_id": 3,
  "timestamp": "2025-12-26T12:00:00.000Z"
}
```

### Comment Events

```json
{
  "type": "comment",
  "action": "created",
  "payload": {
    "id": "507f1f77bcf86cd799439033",
    "task_id": "507f1f77bcf86cd799439011",
    "text": "Comment text",
    "author_id": 3
  },
  "user_id": 3,
  "timestamp": "2025-12-26T12:00:00.000Z"
}
```

### Team Events

```json
{
  "type": "team",
  "action": "updated",
  "payload": {
    "id": "507f1f77bcf86cd799439044",
    "name": "Team Name"
  },
  "user_id": 1,
  "timestamp": "2025-12-26T12:00:00.000Z"
}
```

### Project Events

```json
{
  "type": "project",
  "action": "created",
  "payload": {
    "id": "507f1f77bcf86cd799439055",
    "name": "Project Name",
    "team_id": "507f1f77bcf86cd799439044"
  },
  "user_id": 2,
  "timestamp": "2025-12-26T12:00:00.000Z"
}
```

### Member Events

```json
{
  "type": "member",
  "action": "added",
  "payload": {
    "team_id": "507f1f77bcf86cd799439044",
    "user_id": 7,
    "role": "MEMBER"
  },
  "user_id": 2,
  "timestamp": "2025-12-26T12:00:00.000Z"
}
```

## Redis Configuration

| Setting | Value |
|---------|-------|
| Channel | `pms_events` |
| Host | `redis` (Docker service name) |
| Port | `6379` |
| No persistence | Events are fire-and-forget |

## Frontend State

The frontend maintains:

| State | Purpose |
|-------|---------|
| `isConnected` | SSE connection status |
| `lastEvent` | Most recent event received |
| `toastMessage` | Current notification to display |

## No Database Changes

- No new MongoDB collections
- No new PostgreSQL tables
- Redis is used only for Pub/Sub (no persistence)
- Events are transient - missed events cannot be replayed
