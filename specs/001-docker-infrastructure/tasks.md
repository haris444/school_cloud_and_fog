# Tasks: Docker Infrastructure Skeleton

**Input**: Design documents from `/specs/001-docker-infrastructure/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not requested - skipping test tasks.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create project directory structure and base configuration files

- [x] T001 Create user-service/ directory structure with app/ subdirectory
- [x] T002 [P] Create team-service/ directory structure with app/ subdirectory
- [x] T003 [P] Create task-service/ directory structure with app/ subdirectory
- [x] T004 [P] Create frontend/ directory structure with src/ subdirectory
- [x] T005 [P] Create nginx/ directory
- [x] T006 Copy .env.example to .env at repository root

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create base Dockerfiles and configuration that all user stories depend on

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T007 Create base Dockerfile for user-service in user-service/Dockerfile
- [x] T008 [P] Create base Dockerfile for team-service in team-service/Dockerfile
- [x] T009 [P] Create base Dockerfile for task-service in task-service/Dockerfile
- [x] T010 [P] Create Dockerfile for frontend in frontend/Dockerfile
- [x] T011 Create requirements.txt with Flask dependency in user-service/requirements.txt
- [x] T012 [P] Create requirements.txt with Flask and pymongo in team-service/requirements.txt
- [x] T013 [P] Create requirements.txt with Flask and pymongo in task-service/requirements.txt
- [x] T014 [P] Create package.json with React and Vite in frontend/package.json
- [x] T015 Create vite.config.js with host:true setting in frontend/vite.config.js

**Checkpoint**: All Dockerfiles and dependency files ready - user story implementation can begin

---

## Phase 3: User Story 1 - Developer Starts Project (Priority: P1) MVP

**Goal**: Developer runs `docker-compose up` and all 7 containers start successfully

**Independent Test**: Run `docker-compose up` from project root; all containers start without errors and show healthy status

### Implementation for User Story 1

- [x] T016 [US1] Create Flask app with root endpoint returning "Hello from User Service" in user-service/app/__init__.py
- [x] T017 [P] [US1] Create Flask app with root endpoint returning "Hello from Team Service" in team-service/app/__init__.py
- [x] T018 [P] [US1] Create Flask app with root endpoint returning "Hello from Task Service" in task-service/app/__init__.py
- [x] T019 [P] [US1] Create basic React App component in frontend/src/App.jsx
- [x] T020 [P] [US1] Create React entry point in frontend/src/main.jsx
- [x] T021 [P] [US1] Create index.html template in frontend/index.html
- [x] T022 [US1] Create docker-compose.yml with all 7 services at repository root
- [x] T023 [US1] Add PostgreSQL service configuration to docker-compose.yml
- [x] T024 [US1] Add MongoDB service configuration to docker-compose.yml
- [x] T025 [US1] Add user-service configuration with port 5001 to docker-compose.yml
- [x] T026 [US1] Add team-service configuration with port 5002 to docker-compose.yml
- [x] T027 [US1] Add task-service configuration with port 5003 to docker-compose.yml
- [x] T028 [US1] Add frontend configuration with port 3000 to docker-compose.yml
- [x] T029 [US1] Add nginx configuration with port 80 to docker-compose.yml
- [x] T030 [US1] Create basic nginx.conf with upstream definitions in nginx/nginx.conf
- [x] T031 [US1] Add named volumes for postgres_data and mongo_data in docker-compose.yml
- [x] T032 [US1] Add depends_on with health checks for service startup order in docker-compose.yml
- [ ] T033 [US1] Verify all containers start with docker-compose up --build

**Checkpoint**: All 7 containers start and respond on their ports. MVP complete.

---

## Phase 4: User Story 2 - Developer Makes Code Changes (Priority: P2)

**Goal**: Code changes in Flask or React are reflected immediately without container restart

**Independent Test**: Modify a Flask route response text; verify browser shows new text without restart

### Implementation for User Story 2

- [x] T034 [US2] Add bind mount for user-service source code in docker-compose.yml
- [x] T035 [P] [US2] Add bind mount for team-service source code in docker-compose.yml
- [x] T036 [P] [US2] Add bind mount for task-service source code in docker-compose.yml
- [x] T037 [P] [US2] Add bind mount for frontend source code in docker-compose.yml
- [x] T038 [US2] Configure FLASK_DEBUG=1 environment variable for all Flask services in docker-compose.yml
- [x] T039 [US2] Add anonymous volume for node_modules in frontend service in docker-compose.yml
- [x] T040 [US2] Update requirements.txt to include python-dotenv in user-service/requirements.txt
- [x] T041 [P] [US2] Update requirements.txt to include python-dotenv in team-service/requirements.txt
- [x] T042 [P] [US2] Update requirements.txt to include python-dotenv in task-service/requirements.txt
- [ ] T043 [US2] Verify Flask hot reload works by changing a route response
- [ ] T044 [US2] Verify Vite HMR works by changing App.jsx content

**Checkpoint**: Hot reloading works for all services. Development workflow complete.

---

## Phase 5: User Story 3 - Service Communication Verification (Priority: P3)

**Goal**: All services communicate through Nginx gateway and databases are accessible

**Independent Test**: Access each backend service through Nginx reverse proxy; verify database connections

### Implementation for User Story 3

- [x] T045 [US3] Add /health endpoint with JSON response to user-service/app/__init__.py
- [x] T046 [P] [US3] Add /health endpoint with JSON response to team-service/app/__init__.py
- [x] T047 [P] [US3] Add /health endpoint with JSON response to task-service/app/__init__.py
- [x] T048 [US3] Add psycopg2-binary to user-service/requirements.txt for PostgreSQL connection
- [x] T049 [US3] Add PostgreSQL connection check to /health endpoint in user-service/app/__init__.py
- [x] T050 [US3] Add MongoDB connection check to /health endpoint in team-service/app/__init__.py
- [x] T051 [P] [US3] Add MongoDB connection check to /health endpoint in task-service/app/__init__.py
- [x] T052 [US3] Configure Nginx to proxy /api/users/* to user-service in nginx/nginx.conf
- [x] T053 [US3] Configure Nginx to proxy /api/teams/* to team-service in nginx/nginx.conf
- [x] T054 [US3] Configure Nginx to proxy /api/projects/* to team-service in nginx/nginx.conf
- [x] T055 [US3] Configure Nginx to proxy /api/tasks/* to task-service in nginx/nginx.conf
- [x] T056 [US3] Configure Nginx to proxy /* to frontend in nginx/nginx.conf
- [ ] T057 [US3] Verify http://localhost/api/users/health returns OK through Nginx
- [ ] T058 [US3] Verify http://localhost/api/teams/health returns OK through Nginx
- [ ] T059 [US3] Verify http://localhost/api/tasks/health returns OK through Nginx
- [ ] T060 [US3] Verify database connection status in all health responses

**Checkpoint**: All services accessible through gateway with database connections verified.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and documentation

- [x] T061 Add healthcheck commands for all services in docker-compose.yml
- [ ] T062 Validate stack against quickstart.md steps
- [ ] T063 Test docker-compose down and up preserves database data
- [x] T064 Verify .gitattributes enforces LF line endings
- [ ] T065 Run full stack verification on clean clone

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational - delivers MVP
- **User Story 2 (Phase 4)**: Depends on User Story 1 - adds hot reloading
- **User Story 3 (Phase 5)**: Depends on User Story 1 - adds gateway and DB connections
- **Polish (Phase 6)**: Depends on all user stories complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational - No dependencies on other stories
- **User Story 2 (P2)**: Requires US1 containers to exist for bind mount testing
- **User Story 3 (P3)**: Requires US1 containers to exist for health endpoints

### Within Each Phase

- Tasks marked [P] can run in parallel
- Tasks without [P] must complete in sequence

### Parallel Opportunities

Phase 1 (all parallel):
```
T001, T002, T003, T004, T005 can run simultaneously
```

Phase 2 (Dockerfiles parallel, then dependencies parallel):
```
T007, T008, T009, T010 can run simultaneously
T011, T012, T013, T014 can run simultaneously
```

Phase 3 (Flask apps parallel, then compose sequential):
```
T016, T017, T018, T019, T020, T021 can run simultaneously
T022-T033 should run sequentially (same file: docker-compose.yml)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (5 minutes)
2. Complete Phase 2: Foundational (15 minutes)
3. Complete Phase 3: User Story 1 (30 minutes)
4. **STOP and VALIDATE**: Run `docker-compose up --build`
5. All 7 containers should start and respond

### Incremental Delivery

1. Setup + Foundational → Directory structure ready
2. User Story 1 → Containers start (MVP!)
3. User Story 2 → Hot reload works (Developer experience)
4. User Story 3 → Gateway routing and DB connections (Integration ready)
5. Polish → Production-ready infrastructure

---

## Task Summary

| Phase | Tasks | Parallel Opportunities |
|-------|-------|------------------------|
| Setup | 6 | 5 parallel |
| Foundational | 9 | 7 parallel |
| US1 - Starts Project | 18 | 6 parallel |
| US2 - Code Changes | 11 | 6 parallel |
| US3 - Communication | 16 | 4 parallel |
| Polish | 5 | 0 parallel |
| **Total** | **65** | **28 parallelizable** |

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- docker-compose.yml tasks (T022-T032) must be sequential (same file)
- nginx.conf tasks (T052-T056) must be sequential (same file)
- Verification tasks (T033, T043-T044, T057-T060) require running stack
