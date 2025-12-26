# Feature Specification: Team Service

**Feature Branch**: `003-team-service`
**Created**: 2025-12-26
**Status**: Draft
**Input**: User description: "Phase 2: Organization - Team Service with MongoDB, team CRUD operations, member management, and project CRUD within teams"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Admin Creates Team with Leader (Priority: P1)

System administrators need to create new teams and assign an initial team leader. This is the foundation for all team-based work in the system, as no projects or tasks can exist without a team.

**Why this priority**: Teams are the organizational unit for all work. Without team creation, no other functionality in this service can be used.

**Independent Test**: Admin logs in, creates a new team with a name and description, assigns an existing active user as team leader, and verifies the team appears in the team list with the correct leader.

**Acceptance Scenarios**:

1. **Given** an authenticated admin and an active user, **When** admin creates a team with name, description, and leader assignment, **Then** the team is created and the specified user becomes team leader
2. **Given** an authenticated admin, **When** admin creates a team with a duplicate name, **Then** the system rejects the request with a clear error
3. **Given** an authenticated admin, **When** admin attempts to assign an inactive user as leader, **Then** the system rejects the request
4. **Given** a non-admin user, **When** they attempt to create a team, **Then** the system denies access

---

### User Story 2 - Team Leader Manages Members (Priority: P2)

Team leaders need to add members to their team, remove members, and promote/demote between leader and member roles. This enables teams to grow and evolve as project needs change.

**Why this priority**: Once teams exist, they need members to do work. Member management is essential before projects can be assigned.

**Independent Test**: Team leader logs in, adds a user to their team, changes their role to leader, then demotes back to member, and finally removes them from the team.

**Acceptance Scenarios**:

1. **Given** a team leader, **When** they add an active user to their team, **Then** the user becomes a team member
2. **Given** a team leader, **When** they promote a member to leader, **Then** that user gains leader privileges for the team
3. **Given** a team leader, **When** they demote another leader to member, **Then** that user's role changes to member
4. **Given** a team leader, **When** they remove a member from the team, **Then** the user no longer has access to the team
5. **Given** a team leader, **When** they attempt to remove themselves (the last leader), **Then** the system prevents this action
6. **Given** a team member (not leader), **When** they attempt to add or remove members, **Then** the system denies access

---

### User Story 3 - Users View Their Teams (Priority: P3)

All authenticated users need to see the teams they belong to, with relevant details like team name, description, their role, and member count. This provides organizational context for their work.

**Why this priority**: Users need visibility into their team memberships to navigate to projects and tasks.

**Independent Test**: User logs in and views a list of all teams they belong to, with their role displayed for each team.

**Acceptance Scenarios**:

1. **Given** an authenticated user who is a member of teams, **When** they request their teams list, **Then** they see all teams with their role in each
2. **Given** a team member, **When** they view team details, **Then** they see team name, description, member list, and project count
3. **Given** an authenticated user with no team memberships, **When** they request their teams list, **Then** they see an empty list

---

### User Story 4 - Team Leader Manages Projects (Priority: P4)

Team leaders need to create projects within their team to organize related tasks. Projects have a status lifecycle (Active, Completed, Archived) that leaders can manage.

**Why this priority**: Projects are containers for tasks. This enables the organizational hierarchy: Team > Project > Task.

**Independent Test**: Team leader creates a project in their team, updates its details, changes its status through the lifecycle, and can delete it.

**Acceptance Scenarios**:

1. **Given** a team leader, **When** they create a project with name and description, **Then** the project is created with Active status
2. **Given** a team leader, **When** they update a project's name or description, **Then** the changes are saved
3. **Given** a team leader, **When** they change a project's status to Completed, **Then** the status updates accordingly
4. **Given** a team leader, **When** they delete a project, **Then** the project is removed from the team
5. **Given** a team member (not leader), **When** they attempt to create or modify projects, **Then** the system denies access

---

### User Story 5 - Team Members View Projects (Priority: P5)

Team members need to view all projects within their team to understand the scope of work and navigate to tasks.

**Why this priority**: Members need read access to projects to find and work on tasks.

**Independent Test**: Team member logs in, selects a team, and views the list of projects with their status.

**Acceptance Scenarios**:

1. **Given** a team member, **When** they request projects for their team, **Then** they see all projects with status
2. **Given** a team member, **When** they view a specific project, **Then** they see project details and task count
3. **Given** a user not in the team, **When** they attempt to view the team's projects, **Then** the system denies access

---

### User Story 6 - Admin Manages All Teams (Priority: P6)

Administrators need oversight of all teams in the system, including the ability to view any team, update team information, and delete teams when necessary.

**Why this priority**: Administrative oversight is important but less frequent than daily team operations.

**Independent Test**: Admin views all teams in the system, updates a team's description, and deletes an obsolete team.

**Acceptance Scenarios**:

1. **Given** an admin, **When** they request all teams, **Then** they see every team in the system
2. **Given** an admin, **When** they update any team's information, **Then** the changes are saved
3. **Given** an admin, **When** they delete a team, **Then** the team and its projects are removed
4. **Given** an admin deleting a team, **When** team members exist, **Then** their team role assignments are also removed

---

### Edge Cases

- What happens when a team is deleted that has projects with tasks? (Projects cascade deleted; Task Service handles orphaned tasks)
- What happens when the only team leader is removed from the system? (System prevents removal of last leader)
- How does the system handle adding a user who is already a team member? (Returns error: user already in team)
- What happens when viewing a team where some members have been deleted from the user system? (Display "Unknown User" for deleted members)

## Requirements *(mandatory)*

### Functional Requirements

**Team Management:**
- **FR-001**: System MUST allow admins to create teams with a name, description, and initial leader
- **FR-002**: System MUST enforce unique team names across the organization
- **FR-003**: System MUST allow admins to delete teams
- **FR-004**: System MUST allow admins and team leaders to update team name and description
- **FR-005**: System MUST cascade delete all projects when a team is deleted

**Member Management:**
- **FR-006**: System MUST allow team leaders to add active users as team members
- **FR-007**: System MUST allow team leaders to remove members from their team
- **FR-008**: System MUST allow team leaders to change member roles (LEADER/MEMBER)
- **FR-009**: System MUST prevent removing the last leader from a team
- **FR-010**: System MUST prevent adding a user who is already a team member
- **FR-011**: System MUST remove team role assignments when a team is deleted

**Project Management:**
- **FR-012**: System MUST allow team leaders to create projects with name and description
- **FR-013**: System MUST set new projects to Active status by default
- **FR-014**: System MUST allow team leaders to update project name, description, and status
- **FR-015**: System MUST support project statuses: Active, Completed, Archived
- **FR-016**: System MUST allow team leaders to delete projects

**Access Control:**
- **FR-017**: System MUST restrict team creation and deletion to admins only
- **FR-018**: System MUST restrict member management to team leaders only
- **FR-019**: System MUST restrict project creation/modification to team leaders only
- **FR-020**: System MUST allow team members to view their team's details and projects
- **FR-021**: System MUST allow admins to view and manage all teams

**Visibility:**
- **FR-022**: System MUST show users only the teams they belong to (except admins who see all)
- **FR-023**: System MUST display member count and project count in team listings
- **FR-024**: System MUST display task count in project listings

### Key Entities

- **Team**: Organizational unit containing projects; has name, description, creation date; members have roles (Leader or Member)
- **Project**: Container for related tasks within a team; has name, description, status (Active/Completed/Archived), creation date
- **Team Membership**: Association between a user and a team with a specific role (Leader or Member)

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Admins can create a new team with leader assignment in under 30 seconds
- **SC-002**: Team leaders can add a new member to their team in under 10 seconds
- **SC-003**: Users can view their team list and navigate to a specific team in under 5 seconds
- **SC-004**: Team leaders can create a new project in under 20 seconds
- **SC-005**: System supports at least 100 teams with 50 members each without performance degradation
- **SC-006**: All team and project operations provide immediate visual feedback on success or failure
- **SC-007**: Access control correctly prevents unauthorized actions 100% of the time

## Assumptions

- Users are already authenticated via the User Service with valid JWT tokens
- The User Service provides endpoints to manage team role assignments (add/update/remove TeamRole entries)
- Team IDs from this service are stored as strings in the User Service's TeamRole table
- Deleting a team should cascade delete all projects (tasks are managed by Task Service)
- A team must always have at least one leader
- Team names must be unique across the entire system
- Admins can view all teams but regular users only see teams they belong to

## Dependencies

- **User Service**: For authentication (JWT verification) and team role management (add/remove TeamRole entries)
- **Task Service**: Will depend on this service for project references (projects contain tasks)

## Out of Scope

- Task management (handled by Task Service)
- User creation or authentication (handled by User Service)
- Real-time notifications for team changes
- Team invitations or approval workflows for joining teams
- Audit logging of team changes
