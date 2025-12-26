# Tasks: React Frontend Application

**Input**: Design documents from `/specs/007-frontend/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md
**Total Tasks**: 58

## Phase 1: Setup

**Purpose**: Project dependencies and folder structure

- [ ] T001 Add react-router-dom dependency to frontend/package.json
- [ ] T002 [P] Create frontend/src/config/ directory
- [ ] T003 [P] Create frontend/src/context/ directory
- [ ] T004 [P] Create frontend/src/services/ directory
- [ ] T005 [P] Create frontend/src/components/ directory
- [ ] T006 [P] Create frontend/src/pages/ directory

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure needed before any page can work

- [ ] T007 Create color configuration in frontend/src/config/colors.js
- [ ] T008 Create API service with JWT handling in frontend/src/services/api.js
- [ ] T009 Create AuthContext provider in frontend/src/context/AuthContext.jsx
- [ ] T010 Create ProtectedRoute component in frontend/src/components/ProtectedRoute.jsx
- [ ] T011 Create Layout component with navigation in frontend/src/components/Layout.jsx
- [ ] T012 Create Navbar component in frontend/src/components/Navbar.jsx
- [ ] T013 [P] Create LoadingSpinner component in frontend/src/components/LoadingSpinner.jsx
- [ ] T014 [P] Create ErrorMessage component in frontend/src/components/ErrorMessage.jsx
- [ ] T015 [P] Create StatusBadge component in frontend/src/components/StatusBadge.jsx
- [ ] T016 [P] Create PriorityBadge component in frontend/src/components/PriorityBadge.jsx
- [ ] T017 Setup React Router in frontend/src/App.jsx with all routes

**Checkpoint**: Foundation ready - pages can now be implemented

---

## Phase 3: User Story 1 - Authentication (Priority: P1)

**Goal**: Users can login and signup

**Independent Test**: Navigate to /login, enter credentials, see dashboard

- [ ] T018 [US1] Create LoginPage in frontend/src/pages/LoginPage.jsx
- [ ] T019 [US1] Create SignupPage in frontend/src/pages/SignupPage.jsx
- [ ] T020 [US1] Implement login API call in api.js
- [ ] T021 [US1] Implement signup API call in api.js
- [ ] T022 [US1] Add logout functionality to AuthContext
- [ ] T023 [US1] Test login flow with admin user
- [ ] T024 [US1] Test signup flow and pending message

**Checkpoint**: Authentication complete - users can login/signup

---

## Phase 4: User Story 2 - Dashboard (Priority: P2)

**Goal**: Users see overview with statistics

**Independent Test**: Login and see team count, task breakdown

- [ ] T025 [US2] Create DashboardPage in frontend/src/pages/DashboardPage.jsx
- [ ] T026 [US2] Implement fetchTeams API call in api.js
- [ ] T027 [US2] Implement fetchMyTasks API call in api.js
- [ ] T028 [US2] Add statistics cards to DashboardPage
- [ ] T029 [US2] Test dashboard displays correct counts

**Checkpoint**: Dashboard complete - users see overview after login

---

## Phase 5: User Story 3 - Teams Management (Priority: P3)

**Goal**: Users view teams, leaders manage members

**Independent Test**: See team list, click team to see details

- [ ] T030 [US3] Create TeamCard component in frontend/src/components/TeamCard.jsx
- [ ] T031 [US3] Create TeamsPage in frontend/src/pages/TeamsPage.jsx
- [ ] T032 [US3] Create TeamDetailPage in frontend/src/pages/TeamDetailPage.jsx
- [ ] T033 [US3] Implement fetchTeam API call in api.js
- [ ] T034 [US3] Implement fetchTeamProjects API call in api.js
- [ ] T035 [US3] Create TeamForm component in frontend/src/components/TeamForm.jsx
- [ ] T036 [US3] Add member management for leaders in TeamDetailPage
- [ ] T037 [US3] Test team list and detail views

**Checkpoint**: Teams complete - users can view and manage teams

---

## Phase 6: User Story 4 - Project & Task Board (Priority: P4)

**Goal**: Users view project tasks with filtering

**Independent Test**: Click project, see tasks, filter by status

- [ ] T038 [US4] Create TaskCard component in frontend/src/components/TaskCard.jsx
- [ ] T039 [US4] Create ProjectPage in frontend/src/pages/ProjectPage.jsx
- [ ] T040 [US4] Implement fetchTasks API call with filters in api.js
- [ ] T041 [US4] Add status filter dropdown to ProjectPage
- [ ] T042 [US4] Add priority filter to ProjectPage
- [ ] T043 [US4] Create TaskForm component in frontend/src/components/TaskForm.jsx
- [ ] T044 [US4] Test task list with filters

**Checkpoint**: Task board complete - users can view and filter tasks

---

## Phase 7: User Story 5 - Task Details & Comments (Priority: P5)

**Goal**: Users view task details and add comments

**Independent Test**: Click task, see details, add comment

- [ ] T045 [US5] Create TaskDetailPage in frontend/src/pages/TaskDetailPage.jsx
- [ ] T046 [US5] Create CommentList component in frontend/src/components/CommentList.jsx
- [ ] T047 [US5] Create CommentForm component in frontend/src/components/CommentForm.jsx
- [ ] T048 [US5] Implement fetchComments API call in api.js
- [ ] T049 [US5] Implement addComment API call in api.js
- [ ] T050 [US5] Implement deleteComment API call in api.js
- [ ] T051 [US5] Test task detail with comments

**Checkpoint**: Task details complete - users can view and comment

---

## Phase 8: User Story 6 - My Tasks (Priority: P6)

**Goal**: Users see their assigned tasks with quick status update

**Independent Test**: Click My Tasks, see only assigned tasks, change status

- [ ] T052 [US6] Create MyTasksPage in frontend/src/pages/MyTasksPage.jsx
- [ ] T053 [US6] Implement updateTaskStatus API call in api.js
- [ ] T054 [US6] Add inline status update to task cards
- [ ] T055 [US6] Test my tasks with status change

**Checkpoint**: My Tasks complete - users can manage their work

---

## Phase 9: User Story 7 - Admin Panel (Priority: P7)

**Goal**: Admins manage users and teams

**Independent Test**: Admin sees all users, can approve and change roles

- [ ] T056 [US7] Create AdminPage in frontend/src/pages/AdminPage.jsx
- [ ] T057 [US7] Implement fetchAllUsers API call in api.js
- [ ] T058 [US7] Implement activateUser API call in api.js
- [ ] T059 [US7] Implement changeUserRole API call in api.js
- [ ] T060 [US7] Implement createTeam API call in api.js
- [ ] T061 [US7] Implement deleteTeam API call in api.js
- [ ] T062 [US7] Add user management section to AdminPage
- [ ] T063 [US7] Add team management section to AdminPage
- [ ] T064 [US7] Test admin user and team management

**Checkpoint**: Admin panel complete - full system management

---

## Phase 10: Polish & Verification

**Purpose**: Final testing and cleanup

- [ ] T065 Run all quickstart.md test scenarios
- [ ] T066 Verify role-based UI (admin/leader/member see correct options)
- [ ] T067 Verify color config applied consistently
- [ ] T068 Test error handling for failed API calls
- [ ] T069 Verify responsive layout on 1024px width
- [ ] T070 Restart frontend container and verify hot reload works

---

## Dependencies

```
Phase 1 (Setup) → Phase 2 (Foundational) → Phase 3-9 (User Stories) → Phase 10 (Polish)

Within Foundational:
T007 (colors) → T008-T017 (other components use colors)
T008 (api) → T009 (auth uses api)
T009 (auth) → T010-T012 (protected routes use auth)

User Stories can be done sequentially P1→P2→...→P7
```

## User Story Mapping

| Story | Tasks | Priority | Independent Test |
|-------|-------|----------|------------------|
| US1 - Auth | T018-T024 | P1 | Login/signup flow |
| US2 - Dashboard | T025-T029 | P2 | See statistics |
| US3 - Teams | T030-T037 | P3 | View team details |
| US4 - Task Board | T038-T044 | P4 | Filter tasks |
| US5 - Task Details | T045-T051 | P5 | Add comments |
| US6 - My Tasks | T052-T055 | P6 | Update status |
| US7 - Admin | T056-T064 | P7 | Manage users |

## Summary

- **Setup**: 6 tasks
- **Foundational**: 11 tasks
- **User Stories**: 47 tasks (7 stories)
- **Polish**: 6 tasks
- **Total**: 70 tasks
