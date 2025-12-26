# Feature Specification: User Service

**Feature Branch**: `002-user-service`
**Created**: 2025-12-26
**Status**: Draft
**Input**: User description: "Phase 1: Identity - User Service implementation with PostgreSQL schema, JWT authentication, user registration/login, admin approval workflow, and user CRUD operations"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - User Registration and Login (Priority: P1)

A new user visits the application and registers an account with their personal details. After registration, the account is pending approval. Once an admin approves their account, the user can log in and receive an authentication token that allows them to access protected features.

**Why this priority**: Without authentication, no other features can function. This is the foundation for all user interactions with the system.

**Independent Test**: Can be fully tested by registering a user, approving them via admin, logging in, and verifying the authentication token works for protected endpoints.

**Acceptance Scenarios**:

1. **Given** a visitor with no account, **When** they submit valid registration details (username, email, password, first name, last name), **Then** their account is created with pending status (is_active=false)
2. **Given** a registered but inactive user, **When** they attempt to log in, **Then** they receive a clear message indicating their account is pending approval
3. **Given** an active user with valid credentials, **When** they log in, **Then** they receive an authentication token containing their user ID, username, admin status, and team roles
4. **Given** a user with an authentication token, **When** they access a protected endpoint, **Then** the system validates the token and allows access
5. **Given** a user with invalid credentials, **When** they attempt to log in, **Then** they receive an error message without revealing which field was incorrect

---

### User Story 2 - Admin User Approval Workflow (Priority: P2)

An administrator reviews pending user registrations and can approve or deactivate accounts. The admin can also grant or revoke admin privileges to other users.

**Why this priority**: The approval workflow is essential for controlled access to the system. Without admins managing users, new registrations cannot become active.

**Independent Test**: Can be tested by having a seeded admin user approve/deactivate pending accounts and toggle admin status on other users.

**Acceptance Scenarios**:

1. **Given** an admin user, **When** they view the list of all users, **Then** they see all users with their activation status
2. **Given** an admin user and a pending user account, **When** the admin activates the account, **Then** the user's is_active status becomes true and they can log in
3. **Given** an admin user and an active user account, **When** the admin deactivates the account, **Then** the user's is_active status becomes false and they cannot log in
4. **Given** an admin user, **When** they toggle admin status on another user, **Then** that user's is_admin flag is updated accordingly
5. **Given** a non-admin user, **When** they attempt to access admin functions, **Then** they receive an authorization error

---

### User Story 3 - User Profile Management (Priority: P3)

An authenticated user can view their own profile information. The profile includes their personal details and their roles across different teams.

**Why this priority**: Users need to see their own information, but this is less critical than the core authentication and admin workflows.

**Independent Test**: Can be tested by logging in as a user and retrieving their profile and team role information.

**Acceptance Scenarios**:

1. **Given** an authenticated user, **When** they request their profile, **Then** they receive their user details (id, username, email, first name, last name, admin status)
2. **Given** an authenticated user who belongs to teams, **When** they request their team roles, **Then** they receive a list of all teams they belong to with their role in each team
3. **Given** an unauthenticated request, **When** accessing user profile endpoints, **Then** the request is rejected with an authentication error

---

### User Story 4 - Admin User Management (Priority: P4)

An administrator can view individual user details, list users in a specific team, and delete user accounts when necessary.

**Why this priority**: These are supplementary admin operations that enhance management capabilities but are not required for basic system operation.

**Independent Test**: Can be tested by an admin viewing user details, querying team members, and deleting a user account.

**Acceptance Scenarios**:

1. **Given** an admin user, **When** they request details for a specific user by ID, **Then** they receive that user's full profile information
2. **Given** an admin or team leader, **When** they request users in a specific team, **Then** they receive a list of users belonging to that team with their roles
3. **Given** an admin user, **When** they delete a user account, **Then** that user is removed from the system and can no longer log in
4. **Given** a team leader (non-admin), **When** they request a specific user by ID, **Then** they can view that user's profile if the user is in their team

---

### Edge Cases

- What happens when a user registers with an email or username that already exists? The system rejects the registration with a clear error message.
- How does the system handle expired authentication tokens? The system rejects the request and prompts re-authentication.
- What happens when an admin tries to deactivate themselves? The system prevents self-deactivation to avoid locking out all admins.
- What happens when the last admin tries to remove their own admin status? The system prevents this to ensure at least one admin always exists.
- How does the system handle deleted users who are referenced in other services? Other services display "Unknown User" for deleted user references.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow visitors to register with username, email, password, first name, and last name
- **FR-002**: System MUST create new accounts in a pending state (is_active=false) requiring admin approval
- **FR-003**: System MUST validate email format and ensure username and email are unique
- **FR-004**: System MUST securely hash passwords before storage
- **FR-005**: System MUST authenticate users with username/email and password, returning a signed token
- **FR-006**: System MUST embed user ID, username, admin status, activation status, and team roles in authentication tokens
- **FR-007**: System MUST reject login attempts for inactive accounts with appropriate messaging
- **FR-008**: System MUST validate authentication tokens on all protected endpoints
- **FR-009**: System MUST allow admins to list all users in the system
- **FR-010**: System MUST allow admins to activate pending user accounts
- **FR-011**: System MUST allow admins to deactivate active user accounts
- **FR-012**: System MUST allow admins to toggle admin privileges for other users
- **FR-013**: System MUST prevent admins from deactivating themselves
- **FR-014**: System MUST prevent removal of admin status if it would result in zero admins
- **FR-015**: System MUST allow authenticated users to view their own profile
- **FR-016**: System MUST allow authenticated users to view their team roles
- **FR-017**: System MUST allow admins and team leaders to view individual user profiles
- **FR-018**: System MUST allow team members to list users within their team
- **FR-019**: System MUST allow admins to delete user accounts
- **FR-020**: System MUST seed an initial admin account on first startup

### Key Entities

- **User**: Represents a person who can access the system. Contains identity information (username, email, names), authentication credentials (hashed password), and system privileges (is_admin, is_active).
- **TeamRole**: Associates a user with a team and defines their role within that team. A user can have different roles (Leader, Member) in different teams. The team_id references teams stored in a separate service.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can complete registration in under 30 seconds
- **SC-002**: Login response time is under 500 milliseconds
- **SC-003**: Admin approval workflow (view pending users and activate) completes in under 3 clicks
- **SC-004**: 100% of inactive users are blocked from accessing protected features
- **SC-005**: Authentication tokens remain valid for the configured expiration period
- **SC-006**: All password storage uses secure hashing (no plaintext)
- **SC-007**: Failed login attempts do not reveal whether username or password was incorrect

## Assumptions

- An initial admin user will be seeded with known credentials for first-time setup
- Token expiration period follows standard session practices (configurable via environment)
- Team roles are stored in the User Service even though Teams are managed by a separate service
- The team_id in TeamRole is a string representation of the MongoDB ObjectId from the Team Service
- Password requirements follow reasonable defaults (minimum length, complexity not strictly enforced unless specified)
- Email verification is not required for this phase (accounts are approved by admins instead)
