# API Contract: Empty Team Creation (Bucket 2)

## Create Team (Updated)

**Endpoint**: `POST /api/teams/`
**Service**: team-service
**Auth**: JWT required (admin only)

### Request - With Leader (existing behavior)
```
POST /api/teams/
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Alpha Team",
  "description": "Product development team",
  "leader_id": 5
}
```

### Request - Without Leader (new behavior)
```
POST /api/teams/
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "Beta Team",
  "description": "Future expansion team"
}
```

### Response - Success (201)
```json
{
  "id": "507f1f77bcf86cd799439011",
  "name": "Beta Team",
  "description": "Future expansion team",
  "created_at": "2025-12-27T10:00:00Z",
  "member_count": 0
}
```

### Response - Validation Error (400)
```json
{
  "error": "name is required"
}
```

### Response - Invalid Leader (400)
```json
{
  "error": "User not found"
}
```

### Behavior Changes
1. `leader_id` field is now **optional**
2. If `leader_id` provided: create team and add user as LEADER (existing behavior)
3. If `leader_id` omitted: create team with no members
4. Team can receive members later via `POST /<team_id>/members`

---

## Frontend Changes

### TeamForm.jsx / CreateTeamModal.jsx

**Current**: Leader selection is required field
**Updated**: Leader selection is optional

```jsx
// Before
<Select
  label="Team Leader *"
  required
  ...
/>

// After
<Select
  label="Team Leader (optional)"
  required={false}
  placeholder="Select a leader (optional)"
  ...
/>
```

### Validation
- Name: required, max 100 characters
- Description: optional, max 500 characters
- Leader: optional (dropdown with "None" or empty option)
