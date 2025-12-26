# Tasks: Task Comments

**Input**: Design documents from `/specs/005-comment-service/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not requested - skipping test tasks.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: No setup required - extending existing Task Service

- [ ] T001 Verify task-service is running and healthy via http://localhost:5003/health

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [ ] T002 Add Comment document model to task-service/app/models.py with fields: task_id, author_id, text, created_at
- [ ] T003 Add indexes for task_id, author_id, created_at to Comment model in task-service/app/models.py

**Checkpoint**: Comment model ready - user story implementation can begin

---

## Phase 3: User Story 1 - Add Comment to Task (Priority: P1) MVP

**Goal**: Team members can add text comments to tasks they have access to

**Independent Test**: User logs in, navigates to a task, types a comment, submits, sees comment appear with author and timestamp

### Implementation for User Story 1

- [ ] T004 [US1] Implement POST /{taskId}/comments endpoint in task-service/app/__init__.py
- [ ] T005 [US1] Add task existence validation for comment creation in task-service/app/__init__.py
- [ ] T006 [US1] Add team membership check (user must have access to task's project) in task-service/app/__init__.py
- [ ] T007 [US1] Add text validation (1-2000 characters) for comments in task-service/app/__init__.py
- [ ] T008 [US1] Verify comment creation works via direct service access (port 5003)

**Checkpoint**: Users can add comments to tasks. MVP complete.

---

## Phase 4: User Story 2 - View Comments on Tasks (Priority: P2)

**Goal**: Users can view all comments on a task in chronological order

**Independent Test**: User opens a task with existing comments, sees them listed with author, text, and timestamps in order

### Implementation for User Story 2

- [ ] T009 [US2] Implement GET /{taskId}/comments endpoint in task-service/app/__init__.py
- [ ] T010 [US2] Add task existence validation for comment listing in task-service/app/__init__.py
- [ ] T011 [US2] Add team membership check for viewing comments in task-service/app/__init__.py
- [ ] T012 [US2] Return comments sorted by created_at ascending (oldest first) in task-service/app/__init__.py
- [ ] T013 [US2] Verify comment listing works with multiple comments

**Checkpoint**: Users can view comments on tasks they have access to.

---

## Phase 5: User Story 3 - Delete Own Comments (Priority: P3)

**Goal**: Users can delete comments they have authored

**Independent Test**: User views a task, sees their own comment, clicks delete, comment is removed

### Implementation for User Story 3

- [ ] T014 [US3] Implement DELETE /{taskId}/comments/{commentId} endpoint in task-service/app/__init__.py
- [ ] T015 [US3] Add comment existence validation in task-service/app/__init__.py
- [ ] T016 [US3] Add author check (user can only delete own comments) in task-service/app/__init__.py
- [ ] T017 [US3] Verify own comment deletion works

**Checkpoint**: Users can delete their own comments.

---

## Phase 6: User Story 4 - Team Leader Moderates Comments (Priority: P4)

**Goal**: Team leaders and admins can delete any comment on tasks in their team

**Independent Test**: Leader views a task, deletes another user's comment, comment is removed

### Implementation for User Story 4

- [ ] T018 [US4] Extend DELETE endpoint to allow team leaders to delete any comment in task-service/app/__init__.py
- [ ] T019 [US4] Extend DELETE endpoint to allow admins to delete any comment in task-service/app/__init__.py
- [ ] T020 [US4] Verify leader can delete any comment in their team
- [ ] T021 [US4] Verify admin can delete any comment across all teams

**Checkpoint**: Leaders and admins can moderate comments.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Cascade operations and final validation

- [ ] T022 Add cascade delete for comments when task is deleted in task-service/app/__init__.py (update delete_task function)
- [ ] T023 Verify cascade delete works (delete task → comments deleted)
- [ ] T024 Verify all comment endpoints work via Nginx gateway (http://localhost/api/tasks/{taskId}/comments)
- [ ] T025 Run quickstart.md validation scenarios

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - verify service running
- **Foundational (Phase 2)**: Depends on Setup - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational - delivers MVP
- **User Story 2 (Phase 4)**: Depends on US1 (needs comments to exist for viewing)
- **User Story 3 (Phase 5)**: Depends on US1 (needs comments to exist for deletion)
- **User Story 4 (Phase 6)**: Depends on US3 (extends delete functionality)
- **Polish (Phase 7)**: Depends on all user stories complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational - No dependencies on other stories
- **User Story 2 (P2)**: Can start after US1 - Needs comments to exist
- **User Story 3 (P3)**: Can start after US1 - Needs comments to exist
- **User Story 4 (P4)**: Extends US3 - Modifies same endpoint

### Within Each Phase

- Tasks without [P] must complete in sequence
- Tasks with [P] can run in parallel (different files/sections)

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Verify service running
2. Complete Phase 2: Add Comment model
3. Complete Phase 3: User Story 1 (add comments)
4. **STOP and VALIDATE**: Test comment creation
5. Comments can be added - MVP complete

### Incremental Delivery

1. Setup + Foundational → Comment model ready
2. User Story 1 → Add comments works (MVP!)
3. User Story 2 → View comments works
4. User Story 3 → Delete own comments works
5. User Story 4 → Leader moderation works
6. Polish → Cascade delete, gateway verification

---

## Task Summary

| Phase | Tasks | Description |
|-------|-------|-------------|
| Setup | 1 | Verify service running |
| Foundational | 2 | Comment model + indexes |
| US1 - Add Comment | 5 | POST endpoint + validation |
| US2 - View Comments | 5 | GET endpoint + sorting |
| US3 - Delete Own | 4 | DELETE endpoint + author check |
| US4 - Leader Moderation | 4 | Extend DELETE for leaders/admins |
| Polish | 4 | Cascade delete + gateway verification |
| **Total** | **25** | |

---

## Notes

- All endpoints added to existing task-service/app/__init__.py
- Comment model added to existing task-service/app/models.py
- No new dependencies required (uses existing MongoEngine setup)
- Comments nested under tasks: `/{taskId}/comments`
- Verification tasks (T008, T013, T017, T020, T021, T023-T025) require running stack
