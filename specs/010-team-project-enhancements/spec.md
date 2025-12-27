# Feature Specification: Team & Project Management Enhancements

**Feature Branch**: `010-team-project-enhancements`
**Created**: 2025-12-27
**Status**: Draft
**Input**: Team member actions UI, empty team creation, member/team deletion cascades, and project visibility navigation

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Team Member Self-Removal (Priority: P1)

A team member (admin or leader) can leave a team voluntarily by clicking a "Leave" button next to their name in the member list. This enables users to manage their own team participation without requiring admin intervention.

**Why this priority**: Self-service team management is essential for user autonomy and reduces administrative overhead. Users need the ability to leave teams they no longer participate in.

**Independent Test**: Open any team's member list, click "Leave" button next to your own name, confirm the action, and verify you are removed from the team and no longer see it in your teams list.

**Acceptance Scenarios**:

1. **Given** a user is a member of a team, **When** they click "Leave" next to their name, **Then** they are removed from the team and redirected to the teams list
2. **Given** a user is the only leader of a team, **When** they attempt to leave, **Then** they see an error message explaining they must transfer leadership first
3. **Given** a user leaves a team, **When** the action completes, **Then** all other team members see the updated member list via live updates

---

### User Story 2 - Leadership Transfer (Priority: P1)

A team leader or admin can transfer leadership to another member by clicking a "Make Leader" button. This ensures teams always have proper leadership and enables leadership succession.

**Why this priority**: Critical for team governance. Without leadership transfer, teams can become orphaned when leaders leave, blocking team operations.

**Independent Test**: As a leader, view the member list, click "Make Leader" next to a member's name, confirm the action, and verify the member now has leader privileges.

**Acceptance Scenarios**:

1. **Given** a user is a team leader, **When** they click "Make Leader" next to a member's name, **Then** that member becomes a leader (role = LEADER)
2. **Given** a user is an admin, **When** they click "Make Leader" for any team member, **Then** that member becomes a leader
3. **Given** leadership is transferred, **When** the action completes, **Then** the team now has multiple leaders (original + new)

---

### User Story 3 - Empty Team Creation (Priority: P2)

Admins can create teams without assigning a leader immediately. This allows for team structure setup before members are assigned, supporting flexible organizational workflows.

**Why this priority**: Useful for pre-planning team structures but not critical for day-to-day operations. Teams can still function if created with a leader.

**Independent Test**: As an admin, create a new team without selecting a leader, verify the team is created successfully, then add a leader later.

**Acceptance Scenarios**:

1. **Given** an admin is creating a team, **When** they submit without selecting a leader, **Then** the team is created with no initial members
2. **Given** an empty team exists, **When** a user is added with LEADER role, **Then** the team becomes fully operational
3. **Given** the team creation form, **When** displayed, **Then** the leader selection field is optional (not required)

---

### User Story 4 - Member Removal Cascade (Priority: P2)

When a user is removed from a team, the system automatically removes them from all projects in that team and unassigns them from all tasks in those projects. The removed user sees these changes immediately via live updates.

**Why this priority**: Data consistency is important but this extends existing removal functionality. The core removal already works; this adds proper cascade behavior.

**Independent Test**: Remove a user from a team who has task assignments, verify they are unassigned from all tasks in that team's projects, and verify they see the changes in real-time.

**Acceptance Scenarios**:

1. **Given** a user is assigned tasks in a team's projects, **When** they are removed from the team, **Then** they are unassigned from all those tasks
2. **Given** a user is a member of projects in a team, **When** they are removed from the team, **Then** they lose access to all those projects
3. **Given** a user is being removed from a team, **When** the removal completes, **Then** the removed user sees an immediate notification about losing access

---

### User Story 5 - Team Deletion Cascade (Priority: P3)

When a team is deleted, the system orphans its projects (sets team reference to null) rather than deleting them, handles associated tasks appropriately, and removes all team role entries. This preserves project history while cleaning up team references.

**Why this priority**: Destructive operations need proper cascade handling, but team deletion is rare. Projects should be preserved for historical reference.

**Independent Test**: Delete a team that has projects with tasks, verify projects become orphaned (team = null), tasks remain accessible, and all team_roles entries are removed.

**Acceptance Scenarios**:

1. **Given** a team has projects, **When** the team is deleted, **Then** projects have their team reference set to null (become orphaned)
2. **Given** a team has members with team_roles, **When** the team is deleted, **Then** all team_roles entries for that team are removed
3. **Given** orphaned projects exist, **When** an admin views projects, **Then** orphaned projects are visible and can be reassigned to teams

---

### User Story 6 - Project Visibility Navigation (Priority: P3)

A new "Projects" tab in the navigation provides a unified view of projects based on user permissions. Admins see all projects (including orphaned ones), while regular users see only projects from teams they belong to.

**Why this priority**: Improves navigation and discoverability but is an enhancement to existing functionality. Users can still access projects through team views.

**Independent Test**: As an admin, click the Projects tab and verify all projects (including orphaned) are visible. As a regular user, verify only projects from your teams are shown.

**Acceptance Scenarios**:

1. **Given** a user is an admin, **When** they view the Projects tab, **Then** they see all projects including orphaned ones
2. **Given** a user is a regular member, **When** they view the Projects tab, **Then** they see only projects from teams they belong to
3. **Given** orphaned projects exist, **When** an admin views them, **Then** they are clearly marked as "No Team" or similar indicator

---

### Edge Cases

- What happens when the last leader tries to leave without transferring leadership? System blocks with error message requiring leadership transfer first
- What happens when a team with active tasks is deleted? Tasks remain intact, project becomes orphaned with team = null
- What happens when a user tries to make themselves a leader? Allowed if user has permission (admin or existing leader)
- How does system handle removing a user who created tasks? Tasks remain with original created_by reference preserved
- What if an orphaned project's tasks are completed? Normal task completion workflow applies unchanged

## Requirements *(mandatory)*

### Functional Requirements

**Member Actions (Bucket 1)**
- **FR-001**: System MUST display a "Leave" button next to each member's name in the team member list
- **FR-002**: System MUST allow admins and leaders to leave a team (except the last leader)
- **FR-003**: System MUST display a "Make Leader" button next to non-leader members (visible to leaders and admins only)
- **FR-004**: System MUST promote a member to LEADER role when "Make Leader" is clicked and confirmed
- **FR-005**: System MUST prevent the last leader from leaving until leadership is transferred

**Empty Team Creation (Bucket 2)**
- **FR-006**: System MUST allow team creation without specifying a leader (leader_id is optional)
- **FR-007**: Team creation form MUST NOT require leader selection
- **FR-008**: System MUST allow adding leaders to empty teams after creation

**Member Removal Cascade (Bucket 3)**
- **FR-009**: System MUST unassign the removed user from all tasks in the team's projects
- **FR-010**: System MUST revoke the removed user's access to all projects in the team
- **FR-011**: System MUST notify the removed user in real-time via live updates

**Team Deletion Cascade (Bucket 4)**
- **FR-012**: System MUST set team reference to null on all projects when team is deleted (orphan, not delete)
- **FR-013**: System MUST preserve tasks belonging to orphaned projects
- **FR-014**: System MUST remove all team_roles entries for the deleted team

**Project Visibility (Bucket 5)**
- **FR-015**: System MUST provide a "Projects" navigation tab
- **FR-016**: Admins MUST see all projects (team-assigned and orphaned)
- **FR-017**: Regular users MUST see only projects from teams they belong to
- **FR-018**: Orphaned projects MUST be visually distinguishable (e.g., "No Team" label)

### Key Entities

- **Team**: Organization unit containing members and projects; can now exist without members
- **TeamRole**: User's role (LEADER/MEMBER) in a team; cascade deleted when team is deleted
- **Project**: Work container; can be orphaned (team = null) when team is deleted
- **Task**: Work item; remains when user is unassigned or project is orphaned

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can leave a team in under 3 clicks (Leave button, Confirm, Done)
- **SC-002**: Leadership transfer completes in under 3 clicks (Make Leader, Confirm, Done)
- **SC-003**: 100% of task assignments are properly removed when a user is removed from a team
- **SC-004**: Team deletion preserves 100% of associated project and task data
- **SC-005**: Removed users see access revocation notification within 2 seconds via live updates
- **SC-006**: Projects tab loads within 2 seconds showing appropriate projects based on permissions
- **SC-007**: Zero orphaned projects are visible to non-admin users (proper permission filtering)

## Assumptions

- Users understand the difference between leaving a team and being removed by an admin
- Orphaned projects are a valid state and may be reassigned to new teams later
- The existing live updates (SSE) infrastructure will be used for real-time notifications
- Team creation is admin-only, so empty team creation is an admin feature
- The "Make Leader" action adds a new leader rather than transferring sole leadership

## Out of Scope

- Reassigning orphaned projects to new teams (future feature)
- Bulk member removal or bulk leadership changes
- Team archival (as alternative to deletion)
- Project transfer between teams
