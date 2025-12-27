# API Contract: Member Actions (Bucket 1)

## Leave Team

**Endpoint**: `DELETE /api/teams/<team_id>/leave`
**Service**: team-service
**Auth**: JWT required (any team member)

### Request
```
DELETE /api/teams/507f1f77bcf86cd799439011/leave
Authorization: Bearer <jwt_token>
```

### Response - Success (200)
```json
{
  "message": "Successfully left the team"
}
```

### Response - Last Leader (400)
```json
{
  "error": "Cannot leave team: you are the last leader. Transfer leadership first."
}
```

### Response - Not a Member (404)
```json
{
  "error": "You are not a member of this team"
}
```

### Behavior
1. Get current user ID from JWT
2. Check if user is a member of the team
3. If user is LEADER, check if they are the last leader
4. If last leader, return 400 error
5. Remove team role from user-service
6. Unassign user from all tasks in team's projects
7. Publish `member.removed` event for live updates
8. Return success

---

## Make Leader (Promote Member)

**Endpoint**: `PUT /api/teams/<team_id>/members/<user_id>/role`
**Service**: team-service (existing endpoint)
**Auth**: JWT required (leader or admin)

### Request
```
PUT /api/teams/507f1f77bcf86cd799439011/members/5/role
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "role": "LEADER"
}
```

### Response - Success (200)
```json
{
  "message": "Role updated successfully"
}
```

### Response - Not Found (404)
```json
{
  "error": "User is not a member of this team"
}
```

### Response - Forbidden (403)
```json
{
  "error": "Team leader access required"
}
```

### Behavior
1. Verify requester is leader or admin
2. Verify target user is a team member
3. Update role to LEADER in user-service
4. Publish `member.updated` event for live updates
5. Return success

---

## Frontend Components

### MemberList.jsx Updates

Each member row displays:
- Member name and role badge
- **Leave** button (visible to current user only, next to their own name)
- **Make Leader** button (visible to leaders/admins, next to non-leader members)

### Button States
- Leave button disabled if user is last leader
- Make Leader hidden for existing leaders
- Confirmation dialog before both actions
