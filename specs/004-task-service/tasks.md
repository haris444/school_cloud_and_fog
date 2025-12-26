# Tasks: Task Service

**Input**: Design documents from `/specs/004-task-service/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not requested - skipping test tasks.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: Update dependencies and configure Task Service for MongoDB

- [x] T001 Update requirements.txt with mongoengine, pymongo, requests in task-service/requirements.txt
- [x] T002 Update docker-compose.yml to add TEAM_SERVICE_URL environment variable for task-service
- [x] T003 Update nginx.conf to add /api/tasks route to task-service

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Create MongoEngine connection initialization in task-service/app/db.py
- [x] T005 Create Task document model with indexes in task-service/app/models.py
- [x] T006 Create JWT verification and helper functions in task-service/app/auth.py
- [x] T007 [P] Create Team Service HTTP client in task-service/app/team_client.py
- [x] T008 Add internal project endpoint to Team Service in team-service/app/__init__.py (GET /internal/projects/{projectId})
- [x] T009 Update Flask app initialization with MongoEngine in task-service/app/__init__.py
- [x] T010 Add health endpoint with MongoDB connection check in task-service/app/__init__.py

**Checkpoint**: Foundation ready - database, models, auth, and Team Service integration complete

---

## Phase 3: User Story 1 - Team Leader Creates and Assigns Tasks (Priority: P1) MVP

**Goal**: Team leaders can create tasks within projects and assign them to team members

**Independent Test**: Leader logs in, creates a task in a project, assigns it to a team member, verifies task appears in project's task list

### Implementation for User Story 1

- [x] T011 [US1] Implement POST / endpoint for task creation (leader only) in task-service/app/__init__.py
- [x] T012 [US1] Add project validation via Team Service call in task-service/app/__init__.py
- [x] T013 [US1] Add team leader permission check for task creation in task-service/app/__init__.py
- [x] T014 [US1] Implement PUT /{taskId}/assign endpoint to assign/reassign task in task-service/app/__init__.py
- [x] T015 [US1] Add assignee validation (must be team member) via Team Service in task-service/app/team_client.py
- [x] T016 [US1] Verify task creation and assignment works via direct service access (port 5003)

**Checkpoint**: Leaders can create tasks and assign to team members. MVP complete.

---

## Phase 4: User Story 2 - Team Member Updates Task Status (Priority: P2)

**Goal**: Team members can update the status of tasks assigned to them

**Independent Test**: Member logs in, views assigned task, changes status from TODO → IN_PROGRESS → DONE

### Implementation for User Story 2

- [x] T017 [US2] Implement PUT /{taskId}/status endpoint to change status in task-service/app/__init__.py
- [x] T018 [US2] Add permission check (assignee, leader, or admin can update status) in task-service/app/__init__.py
- [x] T019 [US2] Validate status value is one of TODO, IN_PROGRESS, DONE in task-service/app/__init__.py
- [x] T020 [US2] Verify status update workflow works end-to-end

**Checkpoint**: Members can update task status. Core workflow complete.

---

## Phase 5: User Story 3 - Users Filter and View Tasks (Priority: P3)

**Goal**: Users can filter tasks by status, assignee, and due date

**Independent Test**: User views project tasks, applies filters (status, assignee, overdue), verifies filtered results

### Implementation for User Story 3

- [x] T021 [US3] Implement GET / endpoint to list tasks with filters in task-service/app/__init__.py
- [x] T022 [US3] Add filter parameters: project_id, status, assignee_id, overdue in task-service/app/__init__.py
- [x] T023 [US3] Add is_overdue computed field to task response in task-service/app/models.py
- [x] T024 [US3] Implement GET /{taskId} endpoint for task details in task-service/app/__init__.py
- [x] T025 [US3] Add permission check (team member or admin can view) in task-service/app/__init__.py
- [x] T026 [US3] Verify task filtering works with multiple filter combinations

**Checkpoint**: Users can filter and view tasks effectively.

---

## Phase 6: User Story 4 - Team Leader Manages Task Details (Priority: P4)

**Goal**: Team leaders can update task details and delete tasks

**Independent Test**: Leader updates task title/description/due_date, reassigns task, deletes obsolete task

### Implementation for User Story 4

- [x] T027 [US4] Implement PUT /{taskId} endpoint to update task details in task-service/app/__init__.py
- [x] T028 [US4] Add permission check (leader or admin can update details) in task-service/app/__init__.py
- [x] T029 [US4] Implement DELETE /{taskId} endpoint to delete task in task-service/app/__init__.py
- [x] T030 [US4] Add permission check (leader or admin can delete) in task-service/app/__init__.py
- [x] T031 [US4] Verify task management workflow works end-to-end

**Checkpoint**: Leaders can fully manage task details and lifecycle.

---

## Phase 7: User Story 5 - Users View Their Assigned Tasks Across Projects (Priority: P5)

**Goal**: Users can see all tasks assigned to them in a consolidated view

**Independent Test**: User accesses "my tasks" view, sees tasks from all projects with overdue indicators

### Implementation for User Story 5

- [x] T032 [US5] Implement GET /my-tasks endpoint in task-service/app/__init__.py
- [x] T033 [US5] Add filters for status and overdue to my-tasks endpoint in task-service/app/__init__.py
- [x] T034 [US5] Verify my-tasks returns tasks across multiple projects

**Checkpoint**: Users have consolidated view of their work.

---

## Phase 8: User Story 6 - Admin Manages All Tasks (Priority: P6)

**Goal**: Admins can view and manage tasks across all teams

**Independent Test**: Admin views all tasks, updates/deletes tasks from any team

### Implementation for User Story 6

- [x] T035 [US6] Update GET / endpoint to return all tasks for admins (no team filter) in task-service/app/__init__.py
- [x] T036 [US6] Ensure admin can update/delete any task regardless of team in task-service/app/__init__.py
- [x] T037 [US6] Verify admin oversight and management works across teams

**Checkpoint**: Admins have full oversight of all tasks.

---

## Phase 9: Internal Endpoints & Integration

**Purpose**: Cross-service integration for cascade operations

- [x] T038 Implement DELETE /internal/tasks/project/{projectId} for cascade delete in task-service/app/__init__.py
- [x] T039 Implement PUT /internal/tasks/unassign/{userId} for member removal handling in task-service/app/__init__.py
- [x] T040 Update Team Service to call Task Service on project delete in team-service/app/__init__.py
- [x] T041 Verify cascade delete works (delete project → tasks deleted)

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and integration verification

- [x] T042 Verify all endpoints work via Nginx gateway (http://localhost/api/tasks/*)
- [x] T043 Run quickstart.md validation scenarios
- [x] T044 Verify health endpoint works with MongoDB connection check

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational - delivers MVP
- **User Story 2 (Phase 4)**: Depends on US1 (needs tasks to exist for status updates)
- **User Story 3 (Phase 5)**: Depends on US1 (needs tasks to exist for filtering)
- **User Story 4 (Phase 6)**: Depends on US1 (needs tasks to exist for management)
- **User Story 5 (Phase 7)**: Depends on US1 (needs tasks assigned to user)
- **User Story 6 (Phase 8)**: Depends on US1 (needs tasks to exist for admin view)
- **Internal (Phase 9)**: Depends on US1 (needs tasks to exist for cascade delete)
- **Polish (Phase 10)**: Depends on all user stories complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational - No dependencies on other stories
- **User Story 2 (P2)**: Can start after US1 - Needs tasks with assignees for status updates
- **User Story 3 (P3)**: Can start after US1 - Needs tasks to exist for viewing/filtering
- **User Story 4 (P4)**: Can start after US1 - Needs tasks to exist for management
- **User Story 5 (P5)**: Can start after US1 - Needs assigned tasks for my-tasks view
- **User Story 6 (P6)**: Can start after US1 - Needs tasks to exist for admin oversight

### Within Each Phase

- Tasks without [P] must complete in sequence
- Tasks with [P] can run in parallel (different files/sections)

### Parallel Opportunities

Phase 2 (Foundational):
```
T006, T007 can run simultaneously (different files)
```

After US1 completes, US2-US6 can theoretically start in parallel (all just need tasks to exist).

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (update requirements, docker-compose, nginx)
2. Complete Phase 2: Foundational (models, auth, Team Service client)
3. Complete Phase 3: User Story 1 (task creation and assignment)
4. **STOP and VALIDATE**: Test task creation with leader
5. Leaders can create and assign tasks - MVP complete

### Incremental Delivery

1. Setup + Foundational → Core infrastructure ready
2. User Story 1 → Task creation works (MVP!)
3. User Story 2 → Status updates work
4. User Story 3 → Filtering works
5. User Story 4 → Full task management works
6. User Story 5 → My tasks view works
7. User Story 6 → Admin oversight complete
8. Internal + Polish → Full integration verified

---

## Task Summary

| Phase | Tasks | Parallel Opportunities |
|-------|-------|------------------------|
| Setup | 3 | 0 |
| Foundational | 7 | 1 parallel pair |
| US1 - Task Creation | 6 | 0 |
| US2 - Status Update | 4 | 0 |
| US3 - Filter & View | 6 | 0 |
| US4 - Task Management | 5 | 0 |
| US5 - My Tasks | 3 | 0 |
| US6 - Admin Management | 3 | 0 |
| Internal | 4 | 0 |
| Polish | 3 | 0 |
| **Total** | **44** | Sequential within stories |

---

## Notes

- All Task Service endpoints implemented in task-service/app/__init__.py (single file for simplicity)
- Models use MongoEngine ODM matching Team Service patterns
- JWT tokens read from Authorization header, same JWT_SECRET_KEY as other services
- Task permissions require Team Service calls to validate project/team membership
- T008 adds required internal endpoint to Team Service (prerequisite for Task Service)
- is_overdue computed at runtime (not stored in database)
- Verification tasks (T016, T020, T026, T031, T034, T037, T041-T044) require running stack
