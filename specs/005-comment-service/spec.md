# Feature Specification: Task Comments

**Feature Branch**: `005-comment-service`
**Created**: 2025-12-26
**Status**: Draft
**Input**: User description: "Task Comments - Add comments to tasks with text content, author tracking, and timestamps. Team members can comment on tasks they have access to."

## Architecture Note

Comments are **part of the Task Service** (not a separate microservice). This feature adds:
- `Comment` model to `task-service/app/models.py`
- Comment endpoints under `/tasks/{taskId}/comments` in `task-service/app/__init__.py`

This aligns with the assignment's 3-service architecture (User, Team, Task) where comments fall under Task Management.

## User Scenarios & Testing

### User Story 1 - Team Member Adds Comment to Task (Priority: P1)

A team member views a task they're working on and adds a comment to provide a progress update or ask a question. The comment is saved with their name and timestamp.

**Why this priority**: Comments are the core feature - without adding comments, no other functionality matters.

**Independent Test**: User logs in, navigates to an assigned task, types a comment, submits it, and sees the comment appear with their name and timestamp.

**Acceptance Scenarios**:

1. **Given** a logged-in team member viewing a task in their team, **When** they type a comment and click submit, **Then** the comment is saved and displayed with author name and timestamp
2. **Given** a task with no comments, **When** a user adds the first comment, **Then** the comment appears in the task's comment list
3. **Given** a comment text exceeding 2000 characters, **When** user tries to submit, **Then** system shows validation error

---

### User Story 2 - Users View Comments on Tasks (Priority: P2)

Users can view all comments on a task in chronological order to understand the discussion history and progress updates.

**Why this priority**: Viewing comments is essential for collaboration but depends on comments existing first.

**Independent Test**: User opens a task with existing comments and sees them listed with author, text, and timestamps in order.

**Acceptance Scenarios**:

1. **Given** a task with multiple comments, **When** user views task details, **Then** comments are displayed in chronological order (oldest first)
2. **Given** a task with comments from multiple users, **When** viewing comments, **Then** each comment shows the correct author name
3. **Given** a task in a team the user doesn't belong to, **When** they try to view comments, **Then** access is denied

---

### User Story 3 - Users Delete Their Own Comments (Priority: P3)

Users can delete comments they have authored to remove outdated or incorrect information.

**Why this priority**: Self-moderation is important but less critical than core add/view functionality.

**Independent Test**: User views a task, sees their own comment, clicks delete, confirms, and the comment is removed.

**Acceptance Scenarios**:

1. **Given** a user viewing their own comment, **When** they click delete, **Then** the comment is removed
2. **Given** a regular team member, **When** they try to delete another user's comment, **Then** the action is denied

---

### User Story 4 - Team Leader Moderates Comments (Priority: P4)

Team leaders can delete any comments on tasks within their team to maintain appropriate communication.

**Why this priority**: Leader moderation is needed but less frequent than regular user operations.

**Independent Test**: Leader views a task, sees an inappropriate comment, clicks delete, and the comment is removed.

**Acceptance Scenarios**:

1. **Given** a team leader viewing a task in their team, **When** they click delete on any comment, **Then** the comment is removed
2. **Given** an admin user, **When** they delete any comment in the system, **Then** the comment is removed

---

### Edge Cases

- What happens when a user is removed from a team? Their existing comments remain visible but attributed to them.
- What happens when a task is deleted? All associated comments are cascade deleted.
- How does system handle empty comment text? Validation prevents empty comments.
- What happens when the comment author's account is deactivated? Comments remain with author info preserved.

## Requirements

### Functional Requirements

- **FR-001**: System MUST allow team members to add text comments to tasks they have access to
- **FR-002**: System MUST store comment author (user ID), task reference, text content, and creation timestamp
- **FR-003**: System MUST display comments in chronological order (oldest first)
- **FR-004**: System MUST validate comment text is between 1 and 2000 characters
- **FR-005**: System MUST allow users to delete their own comments
- **FR-006**: System MUST allow team leaders to delete any comment on tasks in their team
- **FR-007**: System MUST allow admins to view and delete any comment in the system
- **FR-008**: System MUST cascade delete all comments when a task is deleted
- **FR-009**: System MUST verify user has access to the task before allowing comment operations

### Key Entities

- **Comment**: Represents a single comment on a task. Contains text content (1-2000 chars), author reference (user_id), task reference (task_id), and creation timestamp.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Users can add a comment to a task in under 5 seconds
- **SC-002**: Comments load within 1 second when viewing task details
- **SC-003**: System correctly enforces permission rules (team membership, leader/admin rights) for all comment operations
- **SC-004**: All comments display accurate author attribution and timestamps

## Assumptions

- Comments are text-only (file attachments are a separate optional feature)
- Comments cannot be edited after creation (only deleted)
- Comment notifications are handled by a separate notification feature

## API Endpoints (Task Service)

- `POST /tasks/{taskId}/comments` - Add comment to task
- `GET /tasks/{taskId}/comments` - List comments for task
- `DELETE /tasks/{taskId}/comments/{commentId}` - Delete comment
