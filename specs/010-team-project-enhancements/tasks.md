# Tasks: Team & Project Management Enhancements

**Input**: Design documents from `/specs/010-team-project-enhancements/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Manual testing per quickstart.md - no automated tests requested.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `user-service/app/`, `team-service/app/`, `task-service/app/`
- **Frontend**: `frontend/src/`

---

## Phase 1: Setup (Data Model Changes)

**Purpose**: Update data model to support orphaned projects

- [x] T001 Make Project.team field optional (required=False) in team-service/app/models.py

**Checkpoint**: Project model can now have team=null

---

## Phase 2: Foundational (Internal Endpoints)

**Purpose**: Add internal endpoints needed by multiple user stories

- [x] T002 [P] Add DELETE /internal/team-roles/<team_id> endpoint in user-service/app/__init__.py
- [x] T003 [P] Add fetchAllProjects API function in frontend/src/services/api.js
- [x] T004 [P] Add leaveTeam API function in frontend/src/services/api.js
- [x] T005 [P] Add promoteToLeader API function in frontend/src/services/api.js

**Checkpoint**: Internal APIs and frontend service functions ready

---

## Phase 3: User Story 1 - Team Member Self-Removal (Priority: P1) 🎯 MVP

**Goal**: Allow members to leave teams voluntarily via "Leave" button

**Independent Test**: Click Leave button next to your name, confirm, verify removed from team

### Backend for US1

- [x] T006 [US1] Add DELETE /<team_id>/leave endpoint in team-service/app/__init__.py
- [x] T007 [US1] Implement last-leader check in leave endpoint (return 400 if last leader)
- [x] T008 [US1] Call unassign_user_tasks when user leaves team in team-service/app/__init__.py
- [x] T009 [US1] Publish member.removed event when user leaves in team-service/app/__init__.py

### Frontend for US1

- [x] T010 [US1] Add Leave button to member row (visible only for current user) in frontend/src/pages/TeamDetailPage.jsx
- [x] T011 [US1] Add confirmation dialog for Leave action in frontend/src/pages/TeamDetailPage.jsx
- [x] T012 [US1] Handle leave response and redirect to teams list in frontend/src/pages/TeamDetailPage.jsx
- [x] T013 [US1] Disable Leave button if user is last leader with tooltip in frontend/src/pages/TeamDetailPage.jsx

**Checkpoint**: Users can leave teams via UI, last leader protected

---

## Phase 4: User Story 2 - Leadership Transfer (Priority: P1)

**Goal**: Allow leaders/admins to promote members to LEADER role via "Make Leader" button

**Independent Test**: Click Make Leader next to a member, confirm, verify they become leader

### Frontend for US2

- [x] T014 [P] [US2] Add Make Leader button to member row (visible to leaders/admins, hidden for existing leaders) in frontend/src/pages/TeamDetailPage.jsx
- [x] T015 [US2] Add confirmation dialog for Make Leader action in frontend/src/pages/TeamDetailPage.jsx
- [x] T016 [US2] Call existing role change API with role=LEADER in frontend/src/pages/TeamDetailPage.jsx
- [x] T017 [US2] Refresh member list after successful promotion in frontend/src/pages/TeamDetailPage.jsx

**Checkpoint**: Leaders can promote members to leader role via UI

---

## Phase 5: User Story 3 - Empty Team Creation (Priority: P2)

**Goal**: Allow team creation without specifying a leader

**Independent Test**: Create team without selecting leader, verify team created with 0 members

### Backend for US3

- [x] T018 [US3] Make leader_id optional in POST / team creation endpoint in team-service/app/__init__.py
- [x] T019 [US3] Skip team role creation when no leader_id provided in team-service/app/__init__.py

### Frontend for US3

- [x] T020 [US3] Make leader select field optional in CreateTeamModal in frontend/src/components/TeamForm.jsx
- [x] T021 [US3] Update form validation to not require leader selection in frontend/src/components/TeamForm.jsx

**Checkpoint**: Admins can create teams without initial leader

---

## Phase 6: User Story 4 - Member Removal Cascade (Priority: P2)

**Goal**: When member removed, unassign their tasks and notify them in real-time

**Independent Test**: Remove member with task assignments, verify tasks unassigned, removed user sees notification

### Backend for US4

- [x] T022 [US4] Ensure remove_member calls unassign_user_tasks in team-service/app/__init__.py (verify existing implementation)
- [x] T023 [US4] Verify member.removed event is published for live updates in team-service/app/__init__.py

### Frontend for US4

- [x] T024 [US4] Add handler for member.removed event targeting current user in frontend/src/context/LiveUpdateContext.jsx
- [x] T025 [US4] Show notification toast when current user is removed from team in frontend/src/components/UpdateToast.jsx

**Checkpoint**: Removed members see immediate notification, tasks unassigned

---

## Phase 7: User Story 5 - Team Deletion Cascade (Priority: P3)

**Goal**: When team deleted, orphan projects and remove all team_roles

**Independent Test**: Delete team with projects, verify projects orphaned (team=null), team_roles removed

### Backend for US5

- [x] T026 [US5] Update delete_team to orphan projects instead of deleting in team-service/app/__init__.py
- [x] T027 [US5] Add call to user-service to delete all team_roles for team in team-service/app/__init__.py
- [x] T028 [US5] Add delete_team_roles helper function in team-service/app/__init__.py
- [x] T029 [US5] Publish team.deleted event after deletion in team-service/app/__init__.py

**Checkpoint**: Team deletion orphans projects and cleans up team_roles

---

## Phase 8: User Story 6 - Project Visibility Navigation (Priority: P3)

**Goal**: Add Projects tab showing all accessible projects based on permissions

**Independent Test**: Admin sees all projects including orphaned; regular user sees only their teams' projects

### Backend for US6

- [x] T030 [US6] Add GET /projects endpoint in team-service/app/__init__.py
- [x] T031 [US6] Implement admin logic (return all projects including orphaned) in team-service/app/__init__.py
- [x] T032 [US6] Implement user logic (return projects from user's teams only) in team-service/app/__init__.py
- [x] T033 [US6] Add is_orphaned and team_name fields to project response in team-service/app/__init__.py

### Frontend for US6

- [x] T034 [P] [US6] Create ProjectsPage.jsx in frontend/src/pages/ProjectsPage.jsx
- [x] T035 [US6] Implement project grid with ProjectCard components in frontend/src/pages/ProjectsPage.jsx
- [x] T036 [US6] Add "No Team" badge for orphaned projects in frontend/src/components/ProjectCard.jsx
- [x] T037 [US6] Add /projects route to App.jsx in frontend/src/App.jsx
- [x] T038 [US6] Add Projects link to navigation in frontend/src/components/Navbar.jsx
- [x] T039 [US6] Subscribe to project events for live updates in frontend/src/pages/ProjectsPage.jsx

**Checkpoint**: Projects tab shows correct projects per user permissions

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Final integration and validation

- [x] T040 [P] Verify all live update events work correctly across all user stories
- [x] T041 [P] Test edge case: last leader cannot leave team
- [x] T042 [P] Test edge case: orphaned projects visible only to admins
- [x] T043 Run quickstart.md validation checklist

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1: Setup (Data Model)
    ↓
Phase 2: Foundational (Internal Endpoints + API Functions)
    ↓
    ├── Phase 3: US1 - Self-Removal (P1) 🎯 MVP
    ├── Phase 4: US2 - Leadership Transfer (P1)
    ├── Phase 5: US3 - Empty Team Creation (P2)
    ├── Phase 6: US4 - Member Removal Cascade (P2)
    ├── Phase 7: US5 - Team Deletion Cascade (P3)
    └── Phase 8: US6 - Project Visibility (P3)
    ↓
Phase 9: Polish
```

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 - Foundational MVP feature
- **US2 (P1)**: Can start after Phase 2 - Uses existing role change API
- **US3 (P2)**: Can start after Phase 2 - Independent of other stories
- **US4 (P2)**: Can start after Phase 2 - Extends existing removal logic
- **US5 (P3)**: Requires T001 (Project.team optional) - Team deletion logic
- **US6 (P3)**: Requires T001 (Project.team optional) - Shows orphaned projects

### Parallel Opportunities

**Phase 2** (all parallel):
- T002, T003, T004, T005 work on different files

**Phase 3-8** (can run in parallel after Phase 2):
- US1-US6 can be worked on in parallel by different developers
- Within each story, [P] marked tasks can run in parallel

---

## Implementation Strategy

### MVP First (US1 + US2 Only)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundational (T002-T005)
3. Complete Phase 3: US1 - Self-Removal
4. Complete Phase 4: US2 - Leadership Transfer
5. **STOP and VALIDATE**: Test member actions independently
6. Deploy/demo if ready - this is the MVP!

### Incremental Delivery

1. Setup + Foundational → Infrastructure ready
2. Add US1 + US2 → **MVP Complete** (member actions work)
3. Add US3 → Empty team creation works
4. Add US4 → Member removal cascade works
5. Add US5 → Team deletion cascade works
6. Add US6 → Projects tab works
7. Each addition builds on stable foundation

---

## Summary

| Phase | Description | Task Count |
|-------|-------------|------------|
| Phase 1 | Setup (Data Model) | 1 |
| Phase 2 | Foundational (Internal APIs) | 4 |
| Phase 3 | US1 - Self-Removal | 8 |
| Phase 4 | US2 - Leadership Transfer | 4 |
| Phase 5 | US3 - Empty Team Creation | 4 |
| Phase 6 | US4 - Member Removal Cascade | 4 |
| Phase 7 | US5 - Team Deletion Cascade | 4 |
| Phase 8 | US6 - Project Visibility | 10 |
| Phase 9 | Polish | 4 |
| **Total** | | **43** |

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story
- US1 + US2 together form the MVP (member self-service)
- Backend changes before frontend for each story
- Commit after each phase or logical group
- Stop at any checkpoint to validate independently
