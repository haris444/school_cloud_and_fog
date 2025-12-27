# Quickstart: Team & Project Management Enhancements

**Feature**: 010-team-project-enhancements
**Date**: 2025-12-27

## Prerequisites

1. Docker containers running: `docker-compose up -d`
2. Access frontend at http://localhost:3000
3. Admin account: `admin` / `admin123`
4. At least one team with members and tasks created

---

## Test Scenario 1: Team Member Self-Removal (US1)

### Setup
1. Login as admin
2. Create a team "Test Team" with a leader and a member
3. Create a project and assign tasks to the member

### Test Steps
1. Login as the team member
2. Navigate to Teams → Test Team
3. Find your name in the member list
4. Click "Leave" button next to your name
5. Confirm the action

### Expected Results
- ✅ You are removed from the team
- ✅ Redirected to Teams list (Test Team no longer visible)
- ✅ Your tasks in that team's projects are unassigned
- ✅ Other team members see the update via live updates

---

## Test Scenario 2: Last Leader Cannot Leave (US1 Edge Case)

### Setup
1. Login as admin
2. Create a team with only ONE leader (no other leaders)

### Test Steps
1. Login as that sole leader
2. Navigate to the team detail page
3. Try to click "Leave" button

### Expected Results
- ✅ "Leave" button is disabled OR
- ✅ Error message: "Cannot leave team: you are the last leader"
- ✅ User remains in the team

---

## Test Scenario 3: Make Leader (US2)

### Setup
1. Login as a team leader
2. Navigate to a team with at least one MEMBER role user

### Test Steps
1. Find a member (not leader) in the member list
2. Click "Make Leader" button next to their name
3. Confirm the action

### Expected Results
- ✅ Member's role badge changes to "LEADER"
- ✅ Team now has multiple leaders
- ✅ Other team members see the update via live updates

---

## Test Scenario 4: Empty Team Creation (US3)

### Setup
1. Login as admin

### Test Steps
1. Navigate to Teams
2. Click "Create Team"
3. Enter name: "Empty Team"
4. Leave leader selection empty/unselected
5. Submit

### Expected Results
- ✅ Team is created successfully
- ✅ Team shows 0 members
- ✅ Can add members later via "Add Member" button

---

## Test Scenario 5: Member Removal Cascade (US4)

### Setup
1. Login as admin
2. Create team "Cascade Test" with a leader
3. Add a member to the team
4. Create a project in the team
5. Create tasks and assign them to the member

### Test Steps
1. As leader, remove the member from the team
2. Check the tasks that were assigned to them

### Expected Results
- ✅ Member is removed from team
- ✅ All their task assignments are cleared (assignee = null)
- ✅ Removed member receives notification (if connected via SSE)

---

## Test Scenario 6: Team Deletion Cascade (US5)

### Setup
1. Login as admin
2. Create team "Delete Test"
3. Add projects to the team
4. Create tasks in those projects

### Test Steps
1. Delete the team
2. Navigate to Projects tab (as admin)
3. Look for the projects that belonged to the deleted team

### Expected Results
- ✅ Team is deleted
- ✅ Projects still exist but show "No Team" label
- ✅ Tasks are preserved and accessible
- ✅ Former team members no longer see the team

---

## Test Scenario 7: Projects Tab - Admin View (US6)

### Setup
1. Have multiple teams with projects
2. Have at least one orphaned project (from scenario 6)

### Test Steps
1. Login as admin
2. Click "Projects" in navigation

### Expected Results
- ✅ See ALL projects from all teams
- ✅ Orphaned projects visible with "No Team" indicator
- ✅ Projects show team name badge
- ✅ Page loads within 2 seconds

---

## Test Scenario 8: Projects Tab - Regular User View (US6)

### Setup
1. Have multiple teams (user is member of some, not all)

### Test Steps
1. Login as a regular user (not admin)
2. Click "Projects" in navigation

### Expected Results
- ✅ See ONLY projects from teams you belong to
- ✅ Projects from other teams NOT visible
- ✅ Orphaned projects NOT visible

---

## API Quick Tests (curl)

### Get JWT Token
```bash
TOKEN=$(curl -s -X POST http://localhost/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' | jq -r '.access_token')
```

### Leave Team
```bash
curl -X DELETE "http://localhost/api/teams/<team_id>/leave" \
  -H "Authorization: Bearer $TOKEN"
```

### Create Empty Team
```bash
curl -X POST http://localhost/api/teams/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Empty Team","description":"No leader yet"}'
```

### List All Projects
```bash
curl http://localhost/api/teams/projects \
  -H "Authorization: Bearer $TOKEN"
```

---

## Validation Checklist

| Scenario | Status |
|----------|--------|
| US1: Member self-removal | ⬜ |
| US1: Last leader blocked | ⬜ |
| US2: Make leader | ⬜ |
| US3: Empty team creation | ⬜ |
| US4: Member removal cascade | ⬜ |
| US5: Team deletion cascade | ⬜ |
| US6: Admin projects view | ⬜ |
| US6: User projects view | ⬜ |
| Live updates working | ⬜ |

Mark each ✅ when validated.
