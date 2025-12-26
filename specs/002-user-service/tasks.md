# Tasks: User Service

**Input**: Design documents from `/specs/002-user-service/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not requested - skipping test tasks.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: Update dependencies for User Service implementation

- [x] T001 Update requirements.txt with Flask-JWT-Extended and Werkzeug in user-service/requirements.txt

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T002 Create database connection helper with get_db_connection() in user-service/app/db.py
- [x] T003 Create database initialization with schema creation in user-service/app/db.py
- [x] T004 Create User model with CRUD operations in user-service/app/models.py
- [x] T005 [P] Create TeamRole model with query operations in user-service/app/models.py
- [x] T006 Create JWT configuration and token creation in user-service/app/auth.py
- [x] T007 Create jwt_required and admin_required decorators in user-service/app/auth.py
- [x] T008 Create admin user seeding function in user-service/app/seed.py
- [x] T009 Update Flask app to initialize database and seed admin on startup in user-service/app/__init__.py

**Checkpoint**: Foundation ready - database, models, auth decorators, and admin seeding complete

---

## Phase 3: User Story 1 - User Registration and Login (Priority: P1) MVP

**Goal**: Users can register accounts and login to receive JWT tokens

**Independent Test**: Register a user, approve via admin, login, verify token works on protected endpoint

### Implementation for User Story 1

- [x] T010 [US1] Implement POST /signup endpoint with validation in user-service/app/__init__.py
- [x] T011 [US1] Implement POST /login endpoint with JWT token generation in user-service/app/__init__.py
- [x] T012 [US1] Add email format validation helper in user-service/app/models.py
- [x] T013 [US1] Add username/email uniqueness check in signup in user-service/app/__init__.py
- [x] T014 [US1] Handle inactive user login attempt with clear error message in user-service/app/__init__.py
- [x] T015 [US1] Verify signup and login work via direct service access (port 5001)

**Checkpoint**: Users can register (pending) and active users can login with JWT. MVP complete.

---

## Phase 4: User Story 2 - Admin User Approval Workflow (Priority: P2)

**Goal**: Admins can list users, activate/deactivate accounts, and toggle admin status

**Independent Test**: Login as seeded admin, list users, activate a pending user, verify they can login

### Implementation for User Story 2

- [x] T016 [US2] Implement GET / endpoint to list all users (admin only) in user-service/app/__init__.py
- [x] T017 [US2] Implement PUT /{id}/activate endpoint in user-service/app/__init__.py
- [x] T018 [US2] Implement PUT /{id}/deactivate endpoint with self-deactivation prevention in user-service/app/__init__.py
- [x] T019 [US2] Implement PUT /{id}/admin endpoint with last-admin protection in user-service/app/__init__.py
- [x] T020 [US2] Add admin count check helper for last-admin protection in user-service/app/models.py
- [x] T021 [US2] Verify admin approval workflow works end-to-end

**Checkpoint**: Admin approval workflow complete. Admins can manage user accounts.

---

## Phase 5: User Story 3 - User Profile Management (Priority: P3)

**Goal**: Authenticated users can view their profile and team roles

**Independent Test**: Login as user, retrieve profile via /me, retrieve team roles

### Implementation for User Story 3

- [x] T022 [US3] Implement GET /me endpoint for current user profile in user-service/app/__init__.py
- [x] T023 [US3] Implement GET /{id}/teams endpoint for user's team roles in user-service/app/__init__.py
- [x] T024 [US3] Add get_user_team_roles query in user-service/app/models.py
- [x] T025 [US3] Verify profile endpoints return correct data

**Checkpoint**: Users can view their own profile and team memberships.

---

## Phase 6: User Story 4 - Admin User Management (Priority: P4)

**Goal**: Admins can view individual users, list team members, and delete users

**Independent Test**: Admin views user by ID, queries team members, deletes a user

### Implementation for User Story 4

- [x] T026 [US4] Implement GET /{id} endpoint to get user by ID in user-service/app/__init__.py
- [x] T027 [US4] Implement DELETE /{id} endpoint to delete user in user-service/app/__init__.py
- [x] T028 [US4] Implement GET /team/{teamId} endpoint to list users in team in user-service/app/__init__.py
- [x] T029 [US4] Add get_users_by_team query in user-service/app/models.py
- [x] T030 [US4] Verify admin management endpoints work correctly

**Checkpoint**: Full admin user management complete.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and integration verification

- [x] T031 Verify all endpoints work via Nginx gateway (http://localhost/api/users/*)
- [x] T032 Run quickstart.md validation scenarios
- [x] T033 Verify health endpoint still works with database connection check

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational - delivers MVP
- **User Story 2 (Phase 4)**: Depends on Foundational - can run parallel with US1 if needed
- **User Story 3 (Phase 5)**: Depends on Foundational - can run parallel with US1/US2
- **User Story 4 (Phase 6)**: Depends on Foundational - can run parallel with others
- **Polish (Phase 7)**: Depends on all user stories complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational - Uses admin seeded in Foundational
- **User Story 3 (P3)**: Can start after Foundational - No dependencies on other stories
- **User Story 4 (P4)**: Can start after Foundational - No dependencies on other stories

### Within Each Phase

- Tasks without [P] must complete in sequence
- Tasks with [P] can run in parallel (different files/sections)
- Foundational phase tasks T004-T005 can run in parallel (same file but different sections)

### Parallel Opportunities

Phase 2 (Foundational):
```
T004, T005 can run simultaneously (different model classes)
```

Phase 3-6 (User Stories):
```
After Foundational completes, all user stories can start in parallel if needed
Each story adds endpoints to __init__.py sequentially
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (update requirements)
2. Complete Phase 2: Foundational (database, models, auth, seeding)
3. Complete Phase 3: User Story 1 (signup, login)
4. **STOP and VALIDATE**: Test registration and login
5. Users can register and login - MVP complete

### Incremental Delivery

1. Setup + Foundational → Core infrastructure ready
2. User Story 1 → Registration and login work (MVP!)
3. User Story 2 → Admin can approve users
4. User Story 3 → Users can view profiles
5. User Story 4 → Full admin management
6. Polish → Gateway verification

---

## Task Summary

| Phase | Tasks | Parallel Opportunities |
|-------|-------|------------------------|
| Setup | 1 | 0 |
| Foundational | 8 | 1 parallel pair |
| US1 - Registration/Login | 6 | 0 |
| US2 - Admin Approval | 6 | 0 |
| US3 - Profile Management | 4 | 0 |
| US4 - Admin Management | 5 | 0 |
| Polish | 3 | 0 |
| **Total** | **33** | Sequential within stories |

---

## Notes

- All endpoints are implemented in user-service/app/__init__.py (single file for simplicity)
- Models use raw SQL via psycopg2 (no ORM per constitution)
- JWT tokens include user_id, username, is_admin, is_active, team_roles
- Seeded admin: username=admin, password=admin123
- Verification tasks (T015, T021, T025, T030, T031-T033) require running stack
