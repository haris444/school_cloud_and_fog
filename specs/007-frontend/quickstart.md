# Quickstart: React Frontend Application

**Feature**: 007-frontend
**Date**: 2025-12-26

## Prerequisites

- Docker containers running (all services + nginx)
- Admin user exists (username: admin, password: admin123)
- At least one team with projects and tasks

## Test Scenarios

### Scenario 1: Login Flow

1. Navigate to http://localhost:3000
2. See login page (unauthenticated users redirected)
3. Enter username: `admin`, password: `admin123`
4. Click Login
5. **Expected**: Redirected to Dashboard, see welcome message

### Scenario 2: Signup Flow

1. Navigate to http://localhost:3000/signup
2. Fill form: username, email, password, first name, last name
3. Click Register
4. **Expected**: Success message "Account created, pending approval"

### Scenario 3: Dashboard Statistics

1. Login as admin
2. View Dashboard
3. **Expected**: See team count, task counts by status, personal tasks

### Scenario 4: Teams List

1. Login as any user
2. Click "Teams" in navigation
3. **Expected**: See list of teams user belongs to
4. Click a team card
5. **Expected**: Navigate to team details with projects

### Scenario 5: Project Tasks View

1. From Team Detail, click a project
2. **Expected**: See task list with status, priority, assignee
3. Use status filter dropdown
4. **Expected**: Tasks filtered by selected status

### Scenario 6: Create Task (Leader)

1. Login as team leader
2. Navigate to a project
3. Click "New Task" button
4. Fill form: title, description, priority, assignee, due date
5. Click Create
6. **Expected**: Task appears in list

### Scenario 7: Task Detail & Comments

1. Click on a task card
2. **Expected**: See full task details
3. See comments section
4. Type a comment and click Post
5. **Expected**: Comment appears in list

### Scenario 8: Update Task Status

1. From task detail or My Tasks
2. Click status dropdown/button
3. Select new status (e.g., TODO → IN_PROGRESS)
4. **Expected**: Status updates immediately, badge color changes

### Scenario 9: My Tasks Page

1. Login as user with assigned tasks
2. Click "My Tasks" in navigation
3. **Expected**: See only tasks assigned to current user
4. Filter by priority
5. **Expected**: List filters correctly

### Scenario 10: Admin User Management

1. Login as admin
2. Click "Admin" in navigation
3. See "Users" section with user list
4. Find a pending user, click "Approve"
5. **Expected**: User becomes active
6. Click "Change Role" on a user
7. **Expected**: Role selector appears, can change

### Scenario 11: Admin Team Management

1. In Admin Panel, see "Teams" section
2. Click "Create Team"
3. Fill: name, description, select leader
4. Click Create
5. **Expected**: Team appears in list
6. Click Delete on a team
7. **Expected**: Confirmation, team removed

### Scenario 12: Logout

1. Click user menu/logout button
2. **Expected**: Token cleared, redirected to login

## Visual Verification Checklist

- [ ] Login page has username and password fields
- [ ] Dashboard shows statistics cards
- [ ] Teams display in card/list format
- [ ] Tasks show priority colors (gray/amber/red)
- [ ] Tasks show status colors (gray/amber/green)
- [ ] Overdue tasks are highlighted red
- [ ] Navigation shows correct items based on role
- [ ] Admin sees "Admin" nav item
- [ ] Forms show loading state during submit
- [ ] Errors display as red messages
- [ ] Success shows as green confirmation

## Role-Based UI Verification

### Admin sees:
- [ ] All teams (not just their own)
- [ ] Admin Panel nav item
- [ ] Create Team button
- [ ] Approve User button for pending users

### Leader sees:
- [ ] Their teams
- [ ] Create Task button in projects
- [ ] Edit Task button on tasks
- [ ] Add/Remove member buttons in team

### Member sees:
- [ ] Their teams
- [ ] Task list (read-only except status)
- [ ] Comment form on tasks
- [ ] My Tasks page
