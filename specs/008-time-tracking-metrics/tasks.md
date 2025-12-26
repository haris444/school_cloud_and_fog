# Tasks: Time Tracking Metrics & Dashboard Analytics

**Input**: Design documents from `/specs/008-time-tracking-metrics/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not explicitly requested - manual testing via curl/browser per existing pattern.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `task-service/app/`
- **Frontend**: `frontend/src/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Install dependencies and prepare project structure

- [x] T001 Install Recharts dependency in frontend/package.json (`npm install recharts`)
- [x] T002 [P] Add fetchMetrics function to frontend/src/services/api.js

---

## Phase 2: Foundational - Automatic Time Tracking (Priority: P1) 🔒 BLOCKING

**Purpose**: Core timestamp recording that MUST be complete before dashboard can display any metrics

**⚠️ CRITICAL**: No dashboard work can begin until this phase is complete - there's no data to display without timestamps

**Goal**: Record timestamps automatically when task assignment or status changes occur

**Independent Test**: Create a task, assign it, change status to IN_PROGRESS, then DONE. Verify `assigned_at`, `started_at`, and `completed_at` are recorded in the task response.

### Implementation for Foundational Phase

- [x] T003 Add timestamp fields (`assigned_at`, `started_at`, `completed_at`) to Task model in task-service/app/models.py
- [x] T004 Update `to_dict()` method to include new timestamp fields and computed times in task-service/app/models.py
- [x] T005 Add index `{ status: 1, completed_at: 1 }` to Task model meta in task-service/app/models.py
- [x] T006 Update task creation endpoint to set `assigned_at` when `assignee_id` is provided in task-service/app/__init__.py
- [x] T007 Update task assignment endpoint to set/clear `assigned_at` based on assignee changes in task-service/app/__init__.py
- [x] T008 Update task status endpoint to set `started_at` when status changes to IN_PROGRESS in task-service/app/__init__.py
- [x] T009 Update task status endpoint to set `completed_at` when status changes to DONE in task-service/app/__init__.py
- [x] T010 Update task status endpoint to clear `completed_at` when status changes FROM DONE in task-service/app/__init__.py
- [x] T011 Update task status endpoint to clear `started_at` when status changes from IN_PROGRESS to TODO in task-service/app/__init__.py

**Checkpoint**: Timestamp recording complete - test by creating/assigning/completing a task and verifying timestamps in response

---

## Phase 3: User Story 1 - View Team Performance Dashboard (Priority: P1) 🎯 MVP

**Goal**: Display visual charts showing team metrics (avg cycle time, active time, throughput) on the dashboard

**Independent Test**: Log in as team leader, navigate to dashboard, verify charts display cycle time, active work time, and throughput metrics for completed tasks within the team.

### Backend Implementation for User Story 1

- [x] T012 [US1] Create metrics aggregation helper function to calculate team metrics in task-service/app/__init__.py
- [x] T013 [US1] Create metrics aggregation helper function to calculate throughput trend in task-service/app/__init__.py
- [x] T014 [US1] Implement GET /metrics endpoint with team_id and days query params in task-service/app/__init__.py
- [x] T015 [US1] Add access control to metrics endpoint (users see their teams, admins see all) in task-service/app/__init__.py
- [x] T016 [US1] Add "No data" handling when no completed tasks exist in metrics endpoint in task-service/app/__init__.py

### Frontend Implementation for User Story 1

- [x] T017 [P] [US1] Create TeamMetricsChart component with BarChart for cycle/active time in frontend/src/components/TeamMetricsChart.jsx
- [x] T018 [P] [US1] Create ThroughputChart component with LineChart for trend in frontend/src/components/ThroughputChart.jsx
- [x] T019 [US1] Add metrics state and fetch logic to DashboardPage in frontend/src/pages/DashboardPage.jsx
- [x] T020 [US1] Integrate TeamMetricsChart into DashboardPage in frontend/src/pages/DashboardPage.jsx
- [x] T021 [US1] Integrate ThroughputChart into DashboardPage in frontend/src/pages/DashboardPage.jsx
- [x] T022 [US1] Add "No data available" message when metrics are empty in frontend/src/pages/DashboardPage.jsx
- [x] T023 [US1] Add loading state while fetching metrics in frontend/src/pages/DashboardPage.jsx

**Checkpoint**: Team dashboard complete - verify charts display for teams with completed tasks

---

## Phase 4: User Story 3 - View Individual Assignee Metrics (Priority: P2)

**Goal**: Add individual team member breakdown to the dashboard metrics

**Independent Test**: Navigate to dashboard and verify individual assignee metrics showing average cycle time, active work time, and task count per team member.

### Backend Implementation for User Story 3

- [x] T024 [US3] Add assignee metrics aggregation to metrics endpoint in task-service/app/__init__.py
- [x] T025 [US3] Resolve user names for assignee metrics via User Service in task-service/app/__init__.py

### Frontend Implementation for User Story 3

- [x] T026 [P] [US3] Create AssigneeMetricsChart component with BarChart in frontend/src/components/AssigneeMetricsChart.jsx
- [x] T027 [US3] Integrate AssigneeMetricsChart into DashboardPage in frontend/src/pages/DashboardPage.jsx
- [x] T028 [US3] Add section header to distinguish team vs individual metrics in frontend/src/pages/DashboardPage.jsx

**Checkpoint**: Individual metrics complete - verify per-assignee breakdown displays correctly

---

## Phase 5: User Story 4 - Dashboard Auto-Refresh (Priority: P3)

**Goal**: Automatically refresh dashboard metrics every 5 minutes

**Independent Test**: View dashboard, wait 5 minutes (or reduce interval for testing), verify charts update automatically when new task is completed.

### Frontend Implementation for User Story 4

- [x] T029 [US4] Add setInterval for 5-minute refresh in DashboardPage useEffect in frontend/src/pages/DashboardPage.jsx
- [x] T030 [US4] Add clearInterval cleanup on component unmount in frontend/src/pages/DashboardPage.jsx
- [x] T031 [US4] Add visual indicator showing last refresh time in frontend/src/pages/DashboardPage.jsx

**Checkpoint**: Auto-refresh complete - verify dashboard updates automatically every 5 minutes

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final improvements and validation

- [x] T032 [P] Handle edge case: task skips IN_PROGRESS (active_time = 0) in task-service/app/__init__.py
- [x] T033 [P] Handle edge case: task reopened (clear completed_at) - verify in task-service/app/__init__.py
- [x] T034 [P] Handle edge case: task reassigned (reset assigned_at) - verify in task-service/app/__init__.py
- [x] T035 Add error handling for metrics API failures in frontend/src/pages/DashboardPage.jsx
- [x] T036 Run quickstart.md validation checklist

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup - BLOCKS all dashboard work
- **User Story 1 (Phase 3)**: Depends on Foundational phase completion
- **User Story 3 (Phase 4)**: Depends on User Story 1 (builds on team dashboard)
- **User Story 4 (Phase 5)**: Depends on User Story 1 (enhances dashboard with refresh)
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

```
Phase 1: Setup
    ↓
Phase 2: Foundational (Timestamp Recording) ← BLOCKING
    ↓
Phase 3: US1 - Team Dashboard (MVP) ←──────────────┐
    ↓                                              │
Phase 4: US3 - Individual Metrics (builds on US1) │
    ↓                                              │
Phase 5: US4 - Auto-Refresh (enhances US1) ───────┘
    ↓
Phase 6: Polish
```

### Within Each Phase

- Backend tasks before frontend tasks (API must exist for frontend to call)
- Model changes before endpoint changes
- Parallel tasks [P] can run simultaneously

### Parallel Opportunities

**Phase 1** (can run in parallel):
- T001 and T002 can run in parallel

**Phase 3** (frontend components can be built in parallel):
- T017 and T018 can run in parallel (different chart components)

**Phase 4**:
- T026 can run in parallel with T024-T025 (different concerns)

**Phase 6** (verification tasks):
- T032, T033, T034 can run in parallel (different edge cases)

---

## Parallel Example: Phase 3 (User Story 1)

```bash
# After backend endpoints complete (T012-T016), launch frontend in parallel:
Task: "Create TeamMetricsChart component in frontend/src/components/TeamMetricsChart.jsx"
Task: "Create ThroughputChart component in frontend/src/components/ThroughputChart.jsx"

# Then integrate both into dashboard:
Task: "Integrate TeamMetricsChart into DashboardPage"
Task: "Integrate ThroughputChart into DashboardPage"
```

---

## Implementation Strategy

### MVP First (Phase 1-3 Only)

1. Complete Phase 1: Setup (install Recharts)
2. Complete Phase 2: Foundational (timestamp recording)
3. Complete Phase 3: User Story 1 (team dashboard)
4. **STOP and VALIDATE**: Test team metrics dashboard independently
5. Deploy/demo if ready - this is the MVP!

### Incremental Delivery

1. Setup + Foundational → Timestamps being recorded
2. Add User Story 1 → Team dashboard visible → **MVP Complete**
3. Add User Story 3 → Individual metrics added
4. Add User Story 4 → Auto-refresh enabled
5. Each story adds value without breaking previous stories

### Suggested MVP Scope

**Minimum Viable Product**: Phases 1-3 (Setup + Foundational + US1)
- Timestamps recorded automatically
- Team metrics displayed on dashboard
- ~23 tasks for MVP

---

## Summary

| Phase | Description | Task Count |
|-------|-------------|------------|
| Phase 1 | Setup | 2 |
| Phase 2 | Foundational (Timestamp Recording) | 9 |
| Phase 3 | US1 - Team Dashboard | 12 |
| Phase 4 | US3 - Individual Metrics | 5 |
| Phase 5 | US4 - Auto-Refresh | 3 |
| Phase 6 | Polish | 5 |
| **Total** | | **36** |

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Phase 2 is BLOCKING - must complete before any dashboard work
- US2 (from spec) is implemented as Phase 2 (Foundational) since it's a prerequisite
- Verify timestamps are recorded before testing dashboard
- Commit after each task or logical group
- Stop at any checkpoint to validate independently
