# Quickstart: Team Service

**Feature**: Team Service (003-team-service)
**Date**: 2025-12-26

## Prerequisites

1. Docker stack running (`docker-compose up -d`)
2. User Service functional with seeded admin (admin/admin123)
3. MongoDB container running on port 27017

## Verification Scenarios

### Scenario 1: Admin Creates Team with Leader

**Goal**: Verify admin can create a team and assign a leader

```bash
# 1. Login as admin
curl -X POST http://localhost/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
# Save the access_token

# 2. Create a test user (if not exists)
curl -X POST http://localhost/api/users/signup \
  -H "Content-Type: application/json" \
  -d '{"username": "leader1", "email": "leader1@test.com", "password": "pass123", "first_name": "Team", "last_name": "Leader"}'

# 3. Activate the user
curl -X PUT http://localhost/api/users/2/activate \
  -H "Authorization: Bearer <ADMIN_TOKEN>"

# 4. Create a team with leader1 as leader
curl -X POST http://localhost/api/teams \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name": "Engineering", "description": "Engineering team", "leader_id": 2}'
# Expected: 201 with team object including id

# 5. Verify team appears in list
curl -X GET http://localhost/api/teams \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
# Expected: Array with the new team
```

**Success Criteria**: Team created with status 201, team appears in list

---

### Scenario 2: Team Leader Manages Members

**Goal**: Verify leader can add/remove members and change roles

```bash
# 1. Login as leader1
curl -X POST http://localhost/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username": "leader1", "password": "pass123"}'
# Save the access_token as LEADER_TOKEN

# 2. Create and activate another user (as admin)
curl -X POST http://localhost/api/users/signup \
  -H "Content-Type: application/json" \
  -d '{"username": "member1", "email": "member1@test.com", "password": "pass123", "first_name": "Team", "last_name": "Member"}'

curl -X PUT http://localhost/api/users/3/activate \
  -H "Authorization: Bearer <ADMIN_TOKEN>"

# 3. Add member to team (as leader)
curl -X POST http://localhost/api/teams/<TEAM_ID>/members \
  -H "Authorization: Bearer <LEADER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"user_id": 3}'
# Expected: 201 with member object

# 4. Promote member to leader
curl -X PUT http://localhost/api/teams/<TEAM_ID>/members/3/role \
  -H "Authorization: Bearer <LEADER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"role": "LEADER"}'
# Expected: 200 with updated role

# 5. Demote back to member
curl -X PUT http://localhost/api/teams/<TEAM_ID>/members/3/role \
  -H "Authorization: Bearer <LEADER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"role": "MEMBER"}'
# Expected: 200

# 6. Remove member
curl -X DELETE http://localhost/api/teams/<TEAM_ID>/members/3 \
  -H "Authorization: Bearer <LEADER_TOKEN>"
# Expected: 200 with success message
```

**Success Criteria**: All member operations succeed with correct status codes

---

### Scenario 3: Team Leader Manages Projects

**Goal**: Verify leader can create and manage projects

```bash
# 1. Create a project (as leader)
curl -X POST http://localhost/api/teams/<TEAM_ID>/projects \
  -H "Authorization: Bearer <LEADER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name": "Q1 Release", "description": "Q1 2026 features"}'
# Expected: 201 with project object, status=ACTIVE

# 2. List projects
curl -X GET http://localhost/api/teams/<TEAM_ID>/projects \
  -H "Authorization: Bearer <LEADER_TOKEN>"
# Expected: Array with the new project

# 3. Update project
curl -X PUT http://localhost/api/projects/<PROJECT_ID> \
  -H "Authorization: Bearer <LEADER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"description": "Updated description"}'
# Expected: 200 with updated project

# 4. Change status to COMPLETED
curl -X PUT http://localhost/api/projects/<PROJECT_ID>/status \
  -H "Authorization: Bearer <LEADER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"status": "COMPLETED"}'
# Expected: 200 with status=COMPLETED

# 5. Archive project
curl -X PUT http://localhost/api/projects/<PROJECT_ID>/status \
  -H "Authorization: Bearer <LEADER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"status": "ARCHIVED"}'
# Expected: 200 with status=ARCHIVED
```

**Success Criteria**: Project lifecycle works correctly

---

### Scenario 4: Access Control Verification

**Goal**: Verify unauthorized actions are rejected

```bash
# 1. Non-admin tries to create team (should fail)
curl -X POST http://localhost/api/teams \
  -H "Authorization: Bearer <MEMBER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name": "Unauthorized", "leader_id": 3}'
# Expected: 403 Admin access required

# 2. Non-member tries to view team (should fail)
curl -X GET http://localhost/api/teams/<TEAM_ID> \
  -H "Authorization: Bearer <NON_MEMBER_TOKEN>"
# Expected: 403 Not a team member

# 3. Member tries to add another member (should fail)
curl -X POST http://localhost/api/teams/<TEAM_ID>/members \
  -H "Authorization: Bearer <MEMBER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"user_id": 4}'
# Expected: 403 Not a team leader

# 4. Try to remove last leader (should fail)
curl -X DELETE http://localhost/api/teams/<TEAM_ID>/members/2 \
  -H "Authorization: Bearer <LEADER_TOKEN>"
# Expected: 400 Cannot remove last leader
```

**Success Criteria**: All unauthorized actions return appropriate 403/400 errors

---

### Scenario 5: Team Deletion Cascade

**Goal**: Verify team deletion removes projects and role assignments

```bash
# 1. Create a team with projects
# (Use admin token)
curl -X POST http://localhost/api/teams \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name": "ToDelete", "leader_id": 2}'

# 2. Add a project
curl -X POST http://localhost/api/teams/<TEAM_ID>/projects \
  -H "Authorization: Bearer <LEADER_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name": "Orphan Project"}'

# 3. Delete the team
curl -X DELETE http://localhost/api/teams/<TEAM_ID> \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
# Expected: 200

# 4. Verify team is gone
curl -X GET http://localhost/api/teams/<TEAM_ID> \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
# Expected: 404

# 5. Verify user's team roles are updated
curl -X GET http://localhost/api/users/2/teams \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
# Expected: Team should not appear in list
```

**Success Criteria**: Team, projects, and role assignments all deleted

## Health Check

```bash
# Direct service
curl http://localhost:5002/health
# Expected: {"status": "ok", "service": "team-service", "database": "connected"}

# Via gateway
curl http://localhost/api/teams/health
# Expected: Same response
```

## Common Issues

1. **MongoDB not connected**: Check `docker-compose logs mongodb` and verify MONGO_URI env var
2. **JWT errors**: Ensure JWT_SECRET_KEY matches User Service
3. **User Service communication fails**: Check Docker network connectivity between services
