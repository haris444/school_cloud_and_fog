# Implementation Tasks: Task Priority Enhancement

**Feature**: 006-task-priority
**Date**: 2025-12-26
**Total Tasks**: 21

## Phase 1: Setup

- [x] T001 Read and understand current Task model in task-service/app/models.py
- [x] T002 Read and understand current Task endpoints in task-service/app/__init__.py

## Phase 2: Model Enhancement (US1 - Set Priority)

- [x] T003 [US1] Add PRIORITY_CHOICES constant to Task class in task-service/app/models.py
- [x] T004 [US1] Add priority StringField with choices and default to Task in task-service/app/models.py
- [x] T005 [US1] Add created_by IntField to Task in task-service/app/models.py
- [x] T006 [US1] Add priority to to_dict() method in task-service/app/models.py
- [x] T007 [US1] Add created_by to to_dict() method in task-service/app/models.py
- [x] T008 [US1] Add priority index to Task meta in task-service/app/models.py

## Phase 3: API Enhancement (US1, US2, US3)

- [x] T009 [US1] Update create_task() to accept and validate priority in task-service/app/__init__.py
- [x] T010 [US1] Update create_task() to set created_by from current user in task-service/app/__init__.py
- [x] T011 [US1] Update update_task() to accept priority (but not created_by) in task-service/app/__init__.py
- [x] T012 [US2] Add priority filter to list_tasks() in task-service/app/__init__.py
- [x] T013 [US2] Add priority filter to my_tasks() in task-service/app/__init__.py

## Phase 4: Verification

- [x] T014 Restart task-service container and verify health endpoint
- [x] T015 Test create task with HIGH priority
- [x] T016 Test create task without priority (defaults to MEDIUM)
- [x] T017 Test update task priority
- [x] T018 Test filter tasks by priority
- [x] T019 Test combined filters (priority + status)
- [x] T020 Test created_by is automatically set
- [x] T021 Test invalid priority value rejected

## Dependencies

```
T001, T002 → T003-T008 (must understand before modifying)
T003-T008 → T009-T013 (model must exist before API uses it)
T009-T013 → T014-T021 (implementation before testing)
```

## User Story Mapping

| Story | Tasks | Goal |
|-------|-------|------|
| US1 - Set Priority | T003-T011 | Leaders can set/change task priority |
| US2 - Filter by Priority | T012-T013 | Users can filter tasks by priority |
| US3 - Track Creator | T005, T007, T010 | System tracks who created each task |
| US4 - Visual Indicators | N/A | Frontend concern, not in this scope |
