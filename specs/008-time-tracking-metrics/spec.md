# Feature Specification: Time Tracking Metrics & Dashboard Analytics

**Feature Branch**: `008-time-tracking-metrics`
**Created**: 2025-12-26
**Status**: Draft
**Input**: User description: "Add time tracking feature that updates every 5 minutes and tracks: 1) Time from task assignment to completion (total cycle time), 2) Time from in progress to completion (active work time). These metrics plus task throughput will be displayed as charts/plots on the dashboard, broken down by team and individual assignee. The tracking should be automatic based on task status changes."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - View Team Performance Dashboard (Priority: P1)

As a team leader, I want to see visual charts showing my team's task completion metrics so that I can understand team productivity and identify bottlenecks.

**Why this priority**: This is the core value proposition - providing visibility into team performance through visual analytics. Without the dashboard visualization, the time tracking data has no user-facing value.

**Independent Test**: Can be fully tested by logging in as a team leader, navigating to the dashboard, and verifying that charts display cycle time, active work time, and throughput metrics for completed tasks within the team.

**Acceptance Scenarios**:

1. **Given** a team has completed tasks with tracked times, **When** the team leader views the dashboard, **Then** they see charts showing average cycle time and active work time broken down by team
2. **Given** a team leader is viewing the dashboard, **When** they look at the throughput chart, **Then** they see the number of tasks completed over time for their team
3. **Given** multiple teams exist, **When** an admin views the dashboard, **Then** they can see metrics for all teams in comparative view

---

### User Story 2 - Automatic Time Tracking on Status Changes (Priority: P1)

As a system, I need to automatically record timestamps when task status changes so that cycle time and active work time can be calculated without manual user intervention.

**Why this priority**: This is the foundational data collection mechanism. Without automatic timestamp recording, no metrics can be calculated.

**Independent Test**: Can be fully tested by creating a task, assigning it, changing status to "in progress", then to "done", and verifying that assignment time, start time, and completion time are recorded automatically.

**Acceptance Scenarios**:

1. **Given** a task exists, **When** it is assigned to a user, **Then** the system records the assignment timestamp
2. **Given** an assigned task exists, **When** the status changes to "IN_PROGRESS", **Then** the system records the start work timestamp
3. **Given** a task is in progress, **When** the status changes to "DONE", **Then** the system records the completion timestamp and calculates both cycle time and active work time
4. **Given** a task is reassigned to a different user, **When** the new assignee is set, **Then** the assignment timestamp is updated to reflect the new assignment time

---

### User Story 3 - View Individual Assignee Metrics (Priority: P2)

As a team leader or admin, I want to see task completion metrics broken down by individual team members so that I can identify high performers and those who may need support.

**Why this priority**: Individual breakdown provides more granular insights after team-level metrics are available. Builds on the team dashboard foundation.

**Independent Test**: Can be fully tested by navigating to the dashboard and viewing individual assignee metrics showing average cycle time, active work time, and task count per team member.

**Acceptance Scenarios**:

1. **Given** a team has multiple members with completed tasks, **When** the leader views individual metrics, **Then** they see each member's average cycle time and active work time
2. **Given** an assignee has completed tasks, **When** viewing their metrics, **Then** the throughput (number of tasks completed) is displayed
3. **Given** a user belongs to multiple teams, **When** viewing their metrics, **Then** the data is shown per-team context

---

### User Story 4 - Dashboard Auto-Refresh (Priority: P3)

As a dashboard user, I want the metrics to automatically refresh periodically so that I see up-to-date information without manually reloading the page.

**Why this priority**: Enhances user experience but is not critical for core functionality. Dashboard can work with manual refresh initially.

**Independent Test**: Can be fully tested by viewing the dashboard, waiting for the refresh interval, and verifying that displayed metrics update automatically when underlying data changes.

**Acceptance Scenarios**:

1. **Given** a user is viewing the dashboard, **When** 5 minutes elapse, **Then** the charts and metrics refresh automatically with latest data
2. **Given** a task is completed while user views dashboard, **When** the next auto-refresh occurs, **Then** the new completion is reflected in the metrics

---

### Edge Cases

- What happens when a task is moved directly from TODO to DONE (skipping IN_PROGRESS)?
  - Active work time should be recorded as zero; cycle time should still be calculated from assignment to completion
- What happens when a task is unassigned before completion?
  - The current assignment timestamp is cleared; if reassigned later, new assignment time starts
- What happens when a task status moves backward (e.g., DONE back to IN_PROGRESS)?
  - The completion timestamp should be cleared; a new completion timestamp is recorded when moved to DONE again
- What happens for tasks that were completed before this feature existed?
  - Historical tasks without timestamps should be excluded from metrics calculations
- What happens when a team has no completed tasks?
  - Dashboard should display a friendly "No data available" message instead of empty charts

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST automatically record the timestamp when a task is assigned to a user
- **FR-002**: System MUST automatically record the timestamp when a task status changes to "IN_PROGRESS"
- **FR-003**: System MUST automatically record the timestamp when a task status changes to "DONE"
- **FR-004**: System MUST calculate cycle time as the duration from assignment timestamp to completion timestamp
- **FR-005**: System MUST calculate active work time as the duration from "IN_PROGRESS" timestamp to completion timestamp
- **FR-006**: System MUST calculate task throughput as the count of completed tasks within a given time period
- **FR-007**: System MUST display metrics grouped by team on the dashboard
- **FR-008**: System MUST display metrics grouped by individual assignee on the dashboard
- **FR-009**: System MUST visualize metrics using charts (line charts for trends, bar charts for comparisons)
- **FR-010**: System MUST auto-refresh dashboard data every 5 minutes
- **FR-011**: System MUST handle tasks that skip the "IN_PROGRESS" status by recording active work time as zero
- **FR-012**: System MUST clear completion timestamp when a completed task is reopened
- **FR-013**: System MUST exclude tasks without timestamp data from metrics calculations
- **FR-014**: System MUST persist all timestamp data to survive system restarts

### Key Entities

- **Task Time Tracking Data**: Extension of existing Task entity with additional timestamp fields:
  - Assignment timestamp (when task was assigned to current assignee)
  - Start work timestamp (when status changed to IN_PROGRESS)
  - Completion timestamp (when status changed to DONE)
  - Calculated cycle time (derived: completion - assignment)
  - Calculated active work time (derived: completion - start work)

- **Team Metrics Aggregate**: Aggregated performance data per team:
  - Team identifier
  - Average cycle time for completed tasks
  - Average active work time for completed tasks
  - Task throughput count by time period
  - Time range for aggregation

- **Assignee Metrics Aggregate**: Aggregated performance data per user:
  - User identifier
  - Team context
  - Average cycle time for completed tasks
  - Average active work time for completed tasks
  - Task throughput count by time period

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Team leaders can view their team's average cycle time and active work time within 3 seconds of loading the dashboard
- **SC-002**: Dashboard displays task throughput trends covering at least the last 30 days of completed tasks
- **SC-003**: Metrics refresh automatically every 5 minutes without requiring page reload
- **SC-004**: 100% of task status changes to DONE result in accurate cycle time calculation (for tasks with assignment timestamp)
- **SC-005**: Individual assignee metrics are available for all team members who have completed at least one task
- **SC-006**: Dashboard charts clearly distinguish between team-level and individual-level metrics
- **SC-007**: System correctly handles all edge cases (skipped statuses, reopened tasks, unassigned tasks) without data corruption

## Assumptions

- The existing task status workflow (TODO, IN_PROGRESS, DONE) remains unchanged
- Tasks can only be assigned to one user at a time
- Time is tracked in UTC to avoid timezone complications
- Dashboard access follows existing role-based permissions (users see their teams, admins see all)
- The 5-minute refresh interval is acceptable for all users (no need for real-time updates)
- Charts will use a standard charting approach suitable for the existing frontend technology
- Historical tasks (created before this feature) will not have retroactive timestamps

## Out of Scope

- Real-time/live updates (WebSocket-based)
- Custom time period selection for metrics (fixed to reasonable defaults)
- Export of metrics to external formats (CSV, PDF)
- Burndown charts or sprint-based tracking
- Estimated vs actual time comparison
- Time tracking for individual work sessions (only status change timestamps)
