# Tasks: Team Service

**Input**: Design documents from `/specs/003-team-service/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not requested - skipping test tasks.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: Update dependencies and configure MongoDB connection for Team Service

- [x] T001 Update requirements.txt with flask-mongoengine in team-service/requirements.txt
- [x] T002 Update docker-compose.yml to add MONGO_URI environment variable for team-service
- [x] T003 Update nginx.conf to add /api/teams route to team-service

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Create MongoEngine connection initialization in team-service/app/db.py
- [x] T005 Create Team document model in team-service/app/models.py
- [x] T006 [P] Create Project document model in team-service/app/models.py
- [x] T007 Create JWT verification and helper functions in team-service/app/auth.py
- [x] T008 [P] Create role checking decorators (admin_required, leader_required, member_required) in team-service/app/auth.py
- [x] T009 Add internal team-role endpoints to User Service in user-service/app/__init__.py
- [x] T010 Update Flask app initialization with MongoEngine in team-service/app/__init__.py
- [x] T011 Add health endpoint with MongoDB connection check in team-service/app/__init__.py

**Checkpoint**: Foundation ready - database, models, auth decorators, and User Service integration complete

---

## Phase 3: User Story 1 - Admin Creates Team with Leader (Priority: P1) MVP

**Goal**: Admins can create new teams and assign an initial team leader

**Independent Test**: Admin logs in, creates a team with leader assignment, verifies team appears in list

### Implementation for User Story 1

- [x] T012 [US1] Implement POST / endpoint for team creation (admin only) in team-service/app/__init__.py
- [x] T013 [US1] Add team name uniqueness validation in team-service/app/models.py
- [x] T014 [US1] Implement User Service client to add team role in team-service/app/user_client.py
- [x] T015 [US1] Add leader validation (check user is active) via User Service call in team-service/app/__init__.py
- [x] T016 [US1] Verify team creation and listing work via direct service access (port 5002)

**Checkpoint**: Admins can create teams with leaders. MVP complete.

---

## Phase 4: User Story 2 - Team Leader Manages Members (Priority: P2)

**Goal**: Team leaders can add/remove members and change roles

**Independent Test**: Leader adds user, promotes to leader, demotes to member, removes from team

### Implementation for User Story 2

- [x] T017 [US2] Implement POST /{teamId}/members endpoint to add member in team-service/app/__init__.py
- [x] T018 [US2] Implement DELETE /{teamId}/members/{userId} endpoint to remove member in team-service/app/__init__.py
- [x] T019 [US2] Implement PUT /{teamId}/members/{userId}/role endpoint to change role in team-service/app/__init__.py
- [x] T020 [US2] Add last-leader protection check in team-service/app/__init__.py
- [x] T021 [US2] Add duplicate member check in team-service/app/__init__.py
- [x] T022 [US2] Verify member management workflow works end-to-end

**Checkpoint**: Team leaders can fully manage team membership.

---

## Phase 5: User Story 3 - Users View Their Teams (Priority: P3)

**Goal**: Users can see teams they belong to with their role

**Independent Test**: User logs in, views team list filtered by their membership

### Implementation for User Story 3

- [x] T023 [US3] Implement GET / endpoint to list teams (filtered by user's team_roles from JWT) in team-service/app/__init__.py
- [x] T024 [US3] Implement GET /{teamId} endpoint for team details with member list in team-service/app/__init__.py
- [x] T025 [US3] Add member count and project count to team response in team-service/app/__init__.py
- [x] T026 [US3] Fetch member details from User Service for team member list in team-service/app/user_client.py
- [x] T027 [US3] Verify team viewing works for team members

**Checkpoint**: Users can view their teams and team details.

---

## Phase 6: User Story 4 - Team Leader Manages Projects (Priority: P4)

**Goal**: Team leaders can create, update, and delete projects within their team

**Independent Test**: Leader creates project, updates it, changes status, deletes it

### Implementation for User Story 4

- [x] T028 [US4] Implement POST /{teamId}/projects endpoint to create project in team-service/app/__init__.py
- [x] T029 [US4] Implement PUT /projects/{projectId} endpoint to update project in team-service/app/__init__.py
- [x] T030 [US4] Implement PUT /projects/{projectId}/status endpoint to change status in team-service/app/__init__.py
- [x] T031 [US4] Implement DELETE /projects/{projectId} endpoint to delete project in team-service/app/__init__.py
- [x] T032 [US4] Verify project management workflow works end-to-end

**Checkpoint**: Team leaders can manage projects within their teams.

---

## Phase 7: User Story 5 - Team Members View Projects (Priority: P5)

**Goal**: Team members can view projects within their team

**Independent Test**: Team member views project list and project details

### Implementation for User Story 5

- [x] T033 [US5] Implement GET /{teamId}/projects endpoint to list projects in team-service/app/__init__.py
- [x] T034 [US5] Implement GET /projects/{projectId} endpoint for project details in team-service/app/__init__.py
- [x] T035 [US5] Add task count to project response (placeholder for Task Service) in team-service/app/__init__.py
- [x] T036 [US5] Verify project viewing works for team members

**Checkpoint**: Team members can view all projects in their team.

---

## Phase 8: User Story 6 - Admin Manages All Teams (Priority: P6)

**Goal**: Admins can view all teams, update any team, and delete teams

**Independent Test**: Admin views all teams, updates a team, deletes a team with cascade

### Implementation for User Story 6

- [x] T037 [US6] Update GET / endpoint to return all teams for admins in team-service/app/__init__.py
- [x] T038 [US6] Implement PUT /{teamId} endpoint for team update (admin/leader) in team-service/app/__init__.py
- [x] T039 [US6] Implement DELETE /{teamId} endpoint for team deletion (admin only) in team-service/app/__init__.py
- [x] T040 [US6] Add cascade delete for projects when team is deleted in team-service/app/__init__.py
- [x] T041 [US6] Call User Service to remove all team roles on team deletion in team-service/app/__init__.py
- [x] T042 [US6] Verify admin team management and cascade deletion works

**Checkpoint**: Admins have full oversight and management of all teams.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and integration verification

- [x] T043 Verify all endpoints work via Nginx gateway (http://localhost/api/teams/*)
- [x] T044 Run quickstart.md validation scenarios
- [x] T045 Verify health endpoint works with MongoDB connection check

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational - delivers MVP
- **User Story 2 (Phase 4)**: Depends on Foundational - can run parallel with US1 if needed
- **User Story 3 (Phase 5)**: Depends on US1 (needs teams to exist)
- **User Story 4 (Phase 6)**: Depends on US1 (needs teams to exist)
- **User Story 5 (Phase 7)**: Depends on US4 (needs projects to exist)
- **User Story 6 (Phase 8)**: Depends on US1, US4 (needs teams and projects to exist)
- **Polish (Phase 9)**: Depends on all user stories complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational - Uses teams from US1 for testing
- **User Story 3 (P3)**: Can start after US1 - Needs teams to exist for viewing
- **User Story 4 (P4)**: Can start after US1 - Needs teams to exist for projects
- **User Story 5 (P5)**: Can start after US4 - Needs projects to exist for viewing
- **User Story 6 (P6)**: Can start after US1, US4 - Needs teams and projects for management

### Within Each Phase

- Tasks without [P] must complete in sequence
- Tasks with [P] can run in parallel (different files/sections)

### Parallel Opportunities

Phase 2 (Foundational):
```
T005, T006 can run simultaneously (same file but different document classes)
T007, T008 can run simultaneously (same file but different functions)
```

Phase 3-8 (User Stories):
```
After Foundational completes, US1 and US2 can start in parallel
US3, US4 can start once US1 completes
US5 starts after US4 completes
US6 can start after US1 and US4 complete
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (update requirements, docker-compose, nginx)
2. Complete Phase 2: Foundational (models, auth, User Service integration)
3. Complete Phase 3: User Story 1 (team creation)
4. **STOP and VALIDATE**: Test team creation with admin
5. Admins can create teams with leaders - MVP complete

### Incremental Delivery

1. Setup + Foundational → Core infrastructure ready
2. User Story 1 → Team creation works (MVP!)
3. User Story 2 → Member management works
4. User Story 3 → Users can view their teams
5. User Story 4 → Leaders can manage projects
6. User Story 5 → Members can view projects
7. User Story 6 → Admin oversight complete
8. Polish → Gateway verification

---

## Task Summary

| Phase | Tasks | Parallel Opportunities |
|-------|-------|------------------------|
| Setup | 3 | 0 |
| Foundational | 8 | 2 parallel pairs |
| US1 - Team Creation | 5 | 0 |
| US2 - Member Management | 6 | 0 |
| US3 - View Teams | 5 | 0 |
| US4 - Project Management | 5 | 0 |
| US5 - View Projects | 4 | 0 |
| US6 - Admin Management | 6 | 0 |
| Polish | 3 | 0 |
| **Total** | **45** | Sequential within stories |

---

## Notes

- All Team Service endpoints implemented in team-service/app/__init__.py (single file for simplicity)
- Models use MongoEngine ODM with flask-mongoengine
- JWT tokens read from Authorization header, verified using same JWT_SECRET_KEY as User Service
- Team roles managed via HTTP calls to User Service internal endpoints
- T009 adds required internal endpoints to User Service (prerequisite for Team Service)
- Seeded admin (admin/admin123) from User Service can be used for testing
- Verification tasks (T016, T022, T027, T032, T036, T042, T043-T045) require running stack
