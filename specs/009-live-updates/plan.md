# Implementation Plan: Live Updates with Redis Pub/Sub & SSE

**Branch**: `009-live-updates` | **Date**: 2025-12-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/009-live-updates/spec.md`

## Summary

Implement real-time live updates using Redis Pub/Sub for inter-service event broadcasting and Server-Sent Events (SSE) for pushing updates to browser clients. When any service modifies data (tasks, comments, teams), it publishes an event to Redis. A dedicated SSE endpoint subscribes to Redis and pushes events to connected browsers instantly.

## Technical Context

**Language/Version**: Python 3.11 (backend), JavaScript/React 18 (frontend)
**Primary Dependencies**: redis-py (backend), Flask SSE, EventSource API (frontend)
**Storage**: Redis (Pub/Sub only, no persistence needed)
**Testing**: Manual testing via multiple browser windows
**Target Platform**: Web browser + Docker microservices
**Project Type**: Web application (microservices backend + React frontend)
**Performance Goals**: <1 second update latency, 100+ concurrent SSE connections
**Constraints**: Must work within existing Docker Compose setup

## Constitution Check

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Microservices Architecture | PASS | Redis enables loose coupling between services |
| II. API-First Design | PASS | SSE endpoint follows REST conventions |
| III. Containerization | PASS | Redis added as Docker container |
| IV. Role-Based Access Control | PASS | SSE respects existing JWT auth |
| V. Simplicity First | PASS | Redis Pub/Sub is minimal complexity for real-time |

**Gate Status**: PASSED

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │ TaskBoard   │  │ TaskDetail  │  │ TeamsPage   │              │
│  │   Page      │  │    Page     │  │             │              │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘              │
│         │                │                │                      │
│         └────────────────┼────────────────┘                      │
│                          │                                       │
│                   ┌──────▼──────┐                                │
│                   │ EventSource │  (SSE Client)                  │
│                   │  /events    │                                │
│                   └──────┬──────┘                                │
└──────────────────────────┼───────────────────────────────────────┘
                           │ SSE Connection
┌──────────────────────────┼───────────────────────────────────────┐
│                    NGINX │ GATEWAY                               │
└──────────────────────────┼───────────────────────────────────────┘
                           │
┌──────────────────────────┼───────────────────────────────────────┐
│              TASK SERVICE│(SSE Endpoint)                         │
│                   ┌──────▼──────┐                                │
│                   │ GET /events │ ◀─── Subscribe to Redis        │
│                   └─────────────┘                                │
│                                                                  │
│   ┌─────────────┐                    ┌─────────────┐             │
│   │ POST /tasks │───Publish Event───▶│             │             │
│   │ PUT /tasks  │                    │    REDIS    │             │
│   │DELETE /tasks│                    │   Pub/Sub   │             │
│   └─────────────┘                    │             │             │
└──────────────────────────────────────┤             ├─────────────┘
                                       │             │
┌──────────────────────────────────────┤             ├─────────────┐
│              TEAM SERVICE            │             │             │
│   ┌─────────────┐                    │             │             │
│   │ POST /teams │───Publish Event───▶│             │             │
│   │ PUT /teams  │                    └─────────────┘             │
│   └─────────────┘                                                │
└──────────────────────────────────────────────────────────────────┘
```

## Project Structure

### New Files

```text
# Docker
docker-compose.yml                    # MODIFY: Add Redis service

# Task Service (SSE endpoint + Redis publisher)
task-service/app/
├── redis_client.py                   # NEW: Redis connection helper
├── events.py                         # NEW: Event publishing functions
└── __init__.py                       # MODIFY: Add SSE endpoint, publish events

# Team Service (Redis publisher)
team-service/app/
├── redis_client.py                   # NEW: Redis connection helper
├── events.py                         # NEW: Event publishing functions
└── __init__.py                       # MODIFY: Publish events on changes

# Frontend
frontend/src/
├── hooks/
│   └── useLiveUpdates.js             # NEW: SSE connection hook
├── context/
│   └── LiveUpdateContext.jsx         # NEW: Global event distribution
├── components/
│   └── UpdateToast.jsx               # NEW: Toast notification component
└── App.jsx                           # MODIFY: Add LiveUpdateProvider
```

## Complexity Tracking

| Addition | Justification |
|----------|---------------|
| Redis container | Required for Pub/Sub - minimal overhead |
| SSE endpoint | Standard pattern for server push |
| Event publishing | ~5 lines per endpoint |
