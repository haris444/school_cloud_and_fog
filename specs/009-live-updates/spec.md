# Feature Specification: Live Updates with Redis Pub/Sub & SSE

**Feature Branch**: `009-live-updates`
**Created**: 2025-12-26
**Status**: Draft
**Input**: User description: "Add real-time live updates using Redis Pub/Sub for inter-service communication and Server-Sent Events (SSE) for pushing updates to browser clients. Updates should be instant when tasks, comments, or team data changes."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Instant Task Updates (Priority: P1)

As a team member viewing the task board, I want to see tasks update instantly when other team members make changes, so that I always have real-time visibility without any delay.

**Why this priority**: Tasks are the core entity. Instant updates prevent confusion, duplicate work, and coordination failures.

**Independent Test**: Open task board in two browser windows with different users. Create, edit, or complete a task in one window and verify it appears in the other window within 1 second.

**Acceptance Scenarios**:

1. **Given** a user is viewing the task board, **When** another user creates a new task, **Then** the new task appears instantly (< 1 second)
2. **Given** a user is viewing the task board, **When** another user changes a task's status, **Then** the task moves to the correct column instantly
3. **Given** a user is viewing the task board, **When** another user deletes a task, **Then** the task disappears instantly
4. **Given** a user is viewing a task detail page, **When** another user updates the task, **Then** the changes appear instantly

---

### User Story 2 - Instant Comment Updates (Priority: P2)

As a user viewing task comments, I want to see new comments appear instantly when other users post them, enabling real-time discussion.

**Why this priority**: Real-time comments enable live collaboration and discussion.

**Independent Test**: Open task detail view in two browser windows. Add a comment in one window and verify it appears in the other window within 1 second.

**Acceptance Scenarios**:

1. **Given** a user is viewing a task's comments, **When** another user adds a comment, **Then** the comment appears instantly
2. **Given** a user is viewing a task's comments, **When** another user deletes a comment, **Then** the comment disappears instantly

---

### User Story 3 - Instant Team/Project Updates (Priority: P3)

As a team member, I want to see team and project changes reflected instantly, so navigation and assignment options stay current.

**Why this priority**: Team/project changes are less frequent but still benefit from instant updates.

**Independent Test**: View team page in two browser windows. Add a team member in one window and verify it appears in the other within 1 second.

**Acceptance Scenarios**:

1. **Given** a user is viewing projects, **When** a new project is created, **Then** it appears instantly
2. **Given** a user is viewing team members, **When** a member is added/removed, **Then** the list updates instantly

---

### User Story 4 - Visual Update Notifications (Priority: P2)

As a user, I want visual feedback when data updates occur, so I notice changes without disruption.

**Why this priority**: Users need awareness of updates without workflow interruption.

**Independent Test**: Trigger a live update and verify a toast notification appears briefly.

**Acceptance Scenarios**:

1. **Given** live updates are enabled, **When** data changes, **Then** a subtle toast notification appears
2. **Given** a notification appears, **Then** it auto-dismisses after 3 seconds

---

### Edge Cases

- What happens when Redis connection is lost?
- What happens when SSE connection drops? (auto-reconnect)
- How does the system handle rapid successive updates?
- What happens when user's browser doesn't support SSE? (fallback)

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST use Redis Pub/Sub to broadcast events between microservices
- **FR-002**: System MUST provide an SSE endpoint for browsers to receive real-time updates
- **FR-003**: Task Service MUST publish events when tasks are created, updated, or deleted
- **FR-004**: Task Service MUST publish events when comments are added or deleted
- **FR-005**: Team Service MUST publish events when teams/projects/members change
- **FR-006**: Frontend MUST establish SSE connection on login and maintain it
- **FR-007**: Frontend MUST auto-reconnect SSE if connection drops
- **FR-008**: System MUST display toast notifications when updates are received
- **FR-009**: Updates MUST be delivered within 1 second of the change occurring
- **FR-010**: System MUST support multiple concurrent browser connections per user

### Key Entities

- **Event**: Message published to Redis (type, payload, timestamp, user_id)
- **Channel**: Redis Pub/Sub channel for each event type (tasks, comments, teams)
- **SSE Connection**: Browser connection to receive server-pushed events

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Updates visible to other users within 1 second of change
- **SC-002**: SSE auto-reconnects within 5 seconds of connection loss
- **SC-003**: System handles 100+ concurrent SSE connections without degradation
- **SC-004**: Redis message latency under 10ms
- **SC-005**: No missed events during normal operation

## Assumptions

- Redis runs as a Docker container alongside other services
- All services can connect to Redis on internal Docker network
- Modern browsers support EventSource API (SSE)
- Users have stable network connections

## Out of Scope

- Offline mode / message queuing for disconnected clients
- End-to-end encryption of events
- Historical event replay
- Mobile push notifications
