# Tasks: Live Updates with Redis Pub/Sub & SSE

**Input**: Design documents from `/specs/009-live-updates/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not explicitly requested - manual testing via multiple browser windows per quickstart.md.

**Organization**: Tasks are grouped by layer (infrastructure, backend, frontend) then by user story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Task Service**: `task-service/app/`
- **Team Service**: `team-service/app/`
- **Frontend**: `frontend/src/`
- **Infrastructure**: `docker-compose.yml`, `nginx/nginx.conf`

---

## Phase 1: Setup (Infrastructure)

**Purpose**: Add Redis container and configure Nginx for SSE streaming

- [x] T001 Add Redis service to docker-compose.yml with port 6379
- [x] T002 Add redis dependency to task-service in docker-compose.yml
- [x] T003 Add redis dependency to team-service in docker-compose.yml
- [x] T004 Add SSE location block to nginx/nginx.conf for /api/tasks/events

**Checkpoint**: Redis container starts, Nginx configured for SSE

---

## Phase 2: Foundational (Backend Redis Clients)

**Purpose**: Create Redis connection helpers for both services

**CRITICAL**: Redis clients must exist before event publishing can work

- [x] T005 [P] Add redis to task-service requirements.txt
- [x] T006 [P] Add redis to team-service requirements.txt
- [x] T007 [P] Create redis_client.py in task-service/app/ with connection helper
- [x] T008 [P] Create redis_client.py in team-service/app/ with connection helper
- [x] T009 [P] Create events.py in task-service/app/ with publish_event function
- [x] T010 [P] Create events.py in team-service/app/ with publish_event function

**Checkpoint**: Both services can publish to Redis channel `pms_events`

---

## Phase 3: Backend SSE Endpoint

**Purpose**: Create SSE endpoint that subscribes to Redis and streams to browsers

- [x] T011 Add /events SSE route in task-service/app/__init__.py
- [x] T012 Implement Redis pubsub subscription in SSE generator
- [x] T013 Add heartbeat every 30 seconds to keep connection alive
- [x] T014 Verify SSE endpoint returns correct headers (text/event-stream, no-cache)

**Checkpoint**: SSE endpoint works - can connect with curl and receive events

---

## Phase 4: User Story 1 - Live Task Updates (Priority: P1)

**Goal**: Publish events when tasks are created, updated, or deleted

**Independent Test**: Open task board in two browser windows. Create/edit/delete task in one, verify instant update in other.

### Backend Event Publishing for US1

- [x] T015 [US1] Publish task.created event in POST /tasks endpoint in task-service/app/__init__.py
- [x] T016 [US1] Publish task.updated event in PUT /tasks/:id endpoint in task-service/app/__init__.py
- [x] T017 [US1] Publish task.updated event in PUT /tasks/:id/status endpoint in task-service/app/__init__.py
- [x] T018 [US1] Publish task.deleted event in DELETE /tasks/:id endpoint in task-service/app/__init__.py

**Checkpoint**: Task CRUD operations publish events to Redis

---

## Phase 5: User Story 2 - Live Comment Updates (Priority: P2)

**Goal**: Publish events when comments are added or deleted

**Independent Test**: View task detail in two windows. Add comment in one, verify instant appearance in other.

### Backend Event Publishing for US2

- [x] T019 [US2] Publish comment.created event in POST /tasks/:id/comments endpoint in task-service/app/__init__.py
- [x] T020 [US2] Publish comment.deleted event in DELETE /tasks/:id/comments/:cid endpoint in task-service/app/__init__.py

**Checkpoint**: Comment operations publish events to Redis

---

## Phase 6: User Story 3 - Live Team/Project Updates (Priority: P3)

**Goal**: Publish events when teams, projects, or members change

**Independent Test**: View team page in two windows. Add member in one, verify instant update in other.

### Backend Event Publishing for US3

- [x] T021 [US3] Publish team.created event in POST /teams endpoint in team-service/app/__init__.py
- [x] T022 [US3] Publish team.updated event in PUT /teams/:id endpoint in team-service/app/__init__.py
- [x] T023 [US3] Publish team.deleted event in DELETE /teams/:id endpoint in team-service/app/__init__.py
- [x] T024 [US3] Publish project.created event in POST /teams/:id/projects endpoint in team-service/app/__init__.py
- [x] T025 [US3] Publish member.added event in POST /teams/:id/members endpoint in team-service/app/__init__.py
- [x] T026 [US3] Publish member.removed event in DELETE /teams/:id/members/:uid endpoint in team-service/app/__init__.py

**Checkpoint**: Team service operations publish events to Redis

---

## Phase 7: Frontend SSE Integration

**Purpose**: Create React hooks and context for receiving SSE events

- [x] T027 [P] Create useLiveUpdates.js hook in frontend/src/hooks/ with EventSource connection
- [x] T028 [P] Create LiveUpdateContext.jsx in frontend/src/context/ for event distribution
- [x] T029 [P] Create UpdateToast.jsx component in frontend/src/components/ for notifications
- [x] T030 Add LiveUpdateProvider to App.jsx wrapping main content
- [x] T031 Connect UpdateToast to LiveUpdateContext in App.jsx

**Checkpoint**: Frontend establishes SSE connection and can receive events

---

## Phase 8: User Story 4 - Visual Notifications (Priority: P2)

**Goal**: Show toast notifications when updates are received

**Independent Test**: Trigger update from another window, verify toast appears and auto-dismisses.

### Frontend Event Handling for US4

- [x] T032 [US4] Add auto-dismiss timer (3 seconds) to UpdateToast in frontend/src/components/UpdateToast.jsx
- [x] T033 [US4] Add fade animation CSS to UpdateToast in frontend/src/components/UpdateToast.jsx
- [x] T034 [US4] Format toast message based on event type/action in frontend/src/components/UpdateToast.jsx

**Checkpoint**: Toast notifications appear with proper styling and auto-dismiss

---

## Phase 9: Frontend Data Refresh

**Purpose**: Update React state when events are received

- [x] T035 [US1] Add task event handler in TaskBoardPage to refresh task list on task events in frontend/src/pages/ProjectPage.jsx
- [x] T036 [US1] Add task event handler in TaskDetailPage to refresh task on task events in frontend/src/pages/TaskDetailPage.jsx
- [x] T037 [US2] Add comment event handler in TaskDetailPage to refresh comments on comment events in frontend/src/pages/TaskDetailPage.jsx
- [x] T038 [US3] Add team event handler in team pages to refresh on team/member events in frontend/src/pages/TeamsPage.jsx
- [x] T039 [US3] Add project event handler to refresh projects on project events in frontend/src/pages/TeamsPage.jsx

**Checkpoint**: All pages refresh data when relevant events are received

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Auto-reconnect, error handling, connection status

- [x] T040 [P] Add auto-reconnect logic to useLiveUpdates hook on connection error in frontend/src/hooks/useLiveUpdates.js
- [x] T041 [P] Add connection status indicator (connected/disconnected) in frontend/src/components/UpdateToast.jsx
- [x] T042 [P] Handle SSE cleanup on component unmount in useLiveUpdates hook
- [x] T043 [P] Add error handling for Redis connection failures in task-service
- [x] T044 [P] Add error handling for Redis connection failures in team-service
- [x] T045 Run quickstart.md validation checklist

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1: Setup (Redis, Nginx)
    ↓
Phase 2: Foundational (Redis clients in both services)
    ↓
Phase 3: SSE Endpoint
    ↓
    ├── Phase 4: US1 - Task Events (backend publishing)
    ├── Phase 5: US2 - Comment Events (backend publishing)
    └── Phase 6: US3 - Team Events (backend publishing)
    ↓
Phase 7: Frontend SSE Integration
    ↓
Phase 8: US4 - Visual Notifications
    ↓
Phase 9: Frontend Data Refresh
    ↓
Phase 10: Polish
```

### Parallel Opportunities

**Phase 2** (can run in parallel):
- T005-T010 all work on different files

**Phase 4-6** (can run in parallel after Phase 3):
- US1, US2, US3 backend publishing are independent

**Phase 7** (can run in parallel):
- T027, T028, T029 work on different files

**Phase 10** (can run in parallel):
- T040-T044 work on different files/concerns

---

## Implementation Strategy

### MVP First (Phases 1-4, 7-8)

1. Complete Phase 1: Setup (Redis + Nginx)
2. Complete Phase 2: Foundational (Redis clients)
3. Complete Phase 3: SSE Endpoint
4. Complete Phase 4: US1 - Task event publishing
5. Complete Phase 7: Frontend SSE integration
6. Complete Phase 8: US4 - Toast notifications
7. **STOP and VALIDATE**: Test live task updates end-to-end
8. Deploy/demo if ready - this is the MVP!

### Incremental Delivery

1. Setup + Foundational + SSE → Infrastructure ready
2. Add US1 backend + Frontend integration → **MVP Complete** (tasks update live)
3. Add US2 backend → Comments update live
4. Add US3 backend → Teams update live
5. Add Phase 9 → All pages react to events
6. Each addition builds on stable foundation

### Suggested MVP Scope

**Minimum Viable Product**: Phases 1-4 + 7-8 (~23 tasks)
- Redis running and connected
- SSE endpoint streaming events
- Task CRUD publishes events
- Frontend receives and displays toast
- Task board sees instant updates

---

## Summary

| Phase | Description | Task Count |
|-------|-------------|------------|
| Phase 1 | Setup (Redis, Nginx) | 4 |
| Phase 2 | Foundational (Redis clients) | 6 |
| Phase 3 | SSE Endpoint | 4 |
| Phase 4 | US1 - Task Events | 4 |
| Phase 5 | US2 - Comment Events | 2 |
| Phase 6 | US3 - Team Events | 6 |
| Phase 7 | Frontend SSE Integration | 5 |
| Phase 8 | US4 - Visual Notifications | 3 |
| Phase 9 | Frontend Data Refresh | 5 |
| Phase 10 | Polish | 6 |
| **Total** | | **45** |

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story
- Backend publishes events AFTER successful database operations
- Frontend uses EventSource API for SSE (auto-reconnect built-in)
- Single Redis channel `pms_events` - client filters by event type
- Event format: `{type, action, payload, user_id, timestamp}`
- Commit after each phase or logical group
- Stop at any checkpoint to validate independently
