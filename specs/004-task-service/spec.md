# Feature Specification: Task Service

**Feature Branch**: `004-task-service`
**Created**: 2025-12-26
**Status**: Draft
**Input**: User description: "Task Service with MongoDB - task CRUD within projects, assignment to team members, status management (TODO, IN_PROGRESS, DONE), due dates, and task filtering"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Team Leader Creates and Assigns Tasks (Priority: P1)

As a team leader, I want to create tasks within my team's projects and assign them to team members so that work can be organized and tracked.

**Why this priority**: This is the core functionality of task management. Without the ability to create and assign tasks, the entire service has no purpose. This enables the fundamental workflow of delegating work.

**Independent Test**: Team leader logs in, navigates to a project, creates a task with title/description/due date, assigns it to a team member, and verifies the task appears in the project's task list.

**Acceptance Scenarios**:

1. **Given** a team leader is authenticated and viewing a project, **When** they create a task with title, description, and due date, **Then** the task is created with status "TODO" and appears in the project's task list
2. **Given** a task exists in a project, **When** the team leader assigns it to a team member, **Then** the task shows the assigned member and the assignee can see the task in their task list
3. **Given** a team leader tries to assign a task, **When** the selected user is not a team member, **Then** the system rejects the assignment with an appropriate error message

---

### User Story 2 - Team Member Updates Task Status (Priority: P2)

As a team member, I want to update the status of tasks assigned to me so that the team can track progress on work items.

**Why this priority**: After tasks are created and assigned, members need to update their progress. This is the primary daily interaction with the system.

**Independent Test**: Team member logs in, views their assigned tasks, changes a task from TODO to IN_PROGRESS, then to DONE, and verifies the status changes are reflected.

**Acceptance Scenarios**:

1. **Given** a team member has a task in "TODO" status, **When** they change the status to "IN_PROGRESS", **Then** the task status is updated and the change is visible to the team
2. **Given** a team member has a task in "IN_PROGRESS" status, **When** they change the status to "DONE", **Then** the task is marked as completed
3. **Given** a team member views tasks, **When** they attempt to update a task not assigned to them, **Then** the system rejects the update (unless they are a leader)

---

### User Story 3 - Users Filter and View Tasks (Priority: P3)

As a team member, I want to filter tasks by status, assignee, and due date so that I can quickly find relevant work items.

**Why this priority**: Filtering becomes essential as the number of tasks grows. This improves usability but is not required for basic functionality.

**Independent Test**: User logs in, views project tasks, applies various filters (by status, by assignee, by due date), and verifies the filtered results match the criteria.

**Acceptance Scenarios**:

1. **Given** a project has multiple tasks with different statuses, **When** a user filters by "IN_PROGRESS", **Then** only tasks with that status are displayed
2. **Given** a project has tasks assigned to different members, **When** a user filters by assignee, **Then** only tasks assigned to that member are displayed
3. **Given** a project has tasks with various due dates, **When** a user filters by "overdue", **Then** only tasks past their due date are displayed
4. **Given** a user applies multiple filters, **When** the results are displayed, **Then** tasks matching ALL filter criteria are shown

---

### User Story 4 - Team Leader Manages Task Details (Priority: P4)

As a team leader, I want to update task details (title, description, due date, assignee) and delete tasks so that I can keep the task list accurate and relevant.

**Why this priority**: Updating and deleting tasks is important for maintenance but less frequent than creation and status updates.

**Independent Test**: Team leader updates a task's title, description, due date, and reassigns it, then deletes an obsolete task and verifies it's removed.

**Acceptance Scenarios**:

1. **Given** a task exists in a project, **When** a team leader updates the title and description, **Then** the changes are saved and visible to team members
2. **Given** a task has a due date, **When** a team leader changes the due date, **Then** the new due date is reflected and affects overdue calculations
3. **Given** a task is assigned to one member, **When** a team leader reassigns it to another member, **Then** the original assignee no longer sees it in their list and the new assignee does
4. **Given** a task exists, **When** a team leader deletes it, **Then** the task is removed from the project and no longer visible

---

### User Story 5 - Users View Their Assigned Tasks Across Projects (Priority: P5)

As a team member, I want to see all tasks assigned to me across all projects so that I have a consolidated view of my work.

**Why this priority**: Cross-project view is a convenience feature that enhances productivity but is not essential for basic task management.

**Independent Test**: User logs in, accesses "My Tasks" view, and sees all tasks assigned to them from all projects they're a member of.

**Acceptance Scenarios**:

1. **Given** a user is assigned tasks in multiple projects, **When** they access their personal task list, **Then** all assigned tasks are displayed regardless of project
2. **Given** a user views their task list, **When** tasks have different statuses, **Then** tasks are grouped or sortable by status
3. **Given** a user views their task list, **When** tasks have different due dates, **Then** overdue and upcoming tasks are clearly indicated

---

### User Story 6 - Admin Manages All Tasks (Priority: P6)

As an admin, I want to view and manage tasks across all teams so that I can provide oversight and resolve issues.

**Why this priority**: Admin oversight is important for governance but is not part of daily team workflows.

**Independent Test**: Admin logs in, views tasks across all teams and projects, and can update or delete any task regardless of team membership.

**Acceptance Scenarios**:

1. **Given** an admin is authenticated, **When** they view tasks, **Then** they can see tasks from all teams and projects
2. **Given** an admin views a task, **When** they update or delete it, **Then** the changes are applied regardless of team membership
3. **Given** an admin views tasks, **When** they filter by team or project, **Then** the filtered results are displayed correctly

---

### Edge Cases

- What happens when a task is assigned to a user who is then removed from the team?
  - The task remains but shows "Unassigned" status and appears in leader's unassigned task list
- What happens when a project is deleted that contains tasks?
  - All tasks within that project are cascade deleted
- What happens when a task due date is set in the past?
  - The system accepts the date but marks the task as "overdue" immediately
- What happens when the same task is updated simultaneously by two users?
  - Last write wins; the system does not provide conflict detection for MVP

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow team leaders to create tasks within projects they lead
- **FR-002**: System MUST allow team leaders to assign tasks to team members only
- **FR-003**: System MUST enforce task status values: TODO, IN_PROGRESS, DONE
- **FR-004**: System MUST allow assignees to update the status of their assigned tasks
- **FR-005**: System MUST allow team leaders to update any task details in their projects
- **FR-006**: System MUST allow team leaders to delete tasks from their projects
- **FR-007**: System MUST support filtering tasks by status, assignee, and due date
- **FR-008**: System MUST provide a "my tasks" view showing all tasks assigned to the current user
- **FR-009**: System MUST allow admins to view and manage all tasks across all teams
- **FR-010**: System MUST validate that assignees are active members of the task's team
- **FR-011**: System MUST cascade delete all tasks when a project is deleted
- **FR-012**: System MUST mark tasks as "overdue" when the due date has passed
- **FR-013**: System MUST unassign tasks when the assigned member is removed from the team

### Key Entities

- **Task**: Represents a work item within a project. Contains title, description, status (TODO/IN_PROGRESS/DONE), due date, assignee reference, project reference, and timestamps.
- **Project**: (Existing entity from Team Service) Contains tasks; owned by a team.
- **Team Member**: (Existing entity from Team Service) Users who can be assigned tasks within their team's projects.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can create a task and assign it in under 30 seconds
- **SC-002**: Status updates reflect immediately (under 1 second) after user action
- **SC-003**: Task lists with 100+ items load and filter in under 2 seconds
- **SC-004**: Users can find any specific task using filters within 3 interactions
- **SC-005**: Zero tasks are orphaned when team members are removed (all unassigned properly)
- **SC-006**: 100% of task operations respect team role permissions (no unauthorized access)

## Assumptions

- Due dates are optional; tasks without due dates are never considered "overdue"
- Tasks can be created without an immediate assignee (assigned later)
- Task descriptions are plain text (no rich text/markdown in MVP)
- There is no task priority field in MVP; tasks are ordered by creation date
- Notifications for task assignments are out of scope for this service
- Task comments/attachments are out of scope for MVP
- Time tracking on tasks is out of scope for MVP
