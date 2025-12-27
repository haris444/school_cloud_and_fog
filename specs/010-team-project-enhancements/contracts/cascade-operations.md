# API Contract: Cascade Operations (Buckets 3 & 4)

## Member Removal Cascade (Bucket 3)

### Existing Endpoint (Enhanced)
**Endpoint**: `DELETE /api/teams/<team_id>/members/<user_id>`
**Service**: team-service
**Auth**: JWT required (leader or admin)

### Current Behavior
1. Remove team role from user-service
2. Publish `member.removed` event

### Enhanced Behavior
1. Remove team role from user-service
2. **NEW**: Unassign user from all tasks in team's projects (call task-service)
3. Publish `member.removed` event
4. **NEW**: Removed user receives live update notification

### Internal Service Call
```
PUT /internal/tasks/unassign/<user_id>?team_id=<team_id>
```
(Already implemented in task-service)

---

## Team Deletion Cascade (Bucket 4)

### Existing Endpoint (Enhanced)
**Endpoint**: `DELETE /api/teams/<team_id>`
**Service**: team-service
**Auth**: JWT required (admin only)

### Current Behavior
1. Delete all projects
2. Delete team

### Enhanced Behavior
1. **NEW**: Orphan all projects (set team=null instead of deleting)
2. **NEW**: Call user-service to delete all team_roles for this team
3. Delete team document
4. Publish `team.deleted` event

### Response - Success (200)
```json
{
  "message": "Team deleted successfully"
}
```

---

## New Internal Endpoints

### Orphan Projects by Team

**Endpoint**: `PUT /internal/projects/orphan-by-team/<team_id>`
**Service**: team-service (internal use)
**Auth**: None (internal only)

```python
# Implementation
Project.objects(team=team_id).update(set__team=None)
```

### Delete Team Roles

**Endpoint**: `DELETE /internal/team-roles/<team_id>`
**Service**: user-service
**Auth**: None (internal only)

### Request
```
DELETE /internal/team-roles/507f1f77bcf86cd799439011
```

### Response (200)
```json
{
  "deleted_count": 5
}
```

### Implementation
```python
@app.route('/internal/team-roles/<team_id>', methods=['DELETE'])
def delete_team_roles(team_id):
    count = TeamRole.query.filter_by(team_id=team_id).delete()
    db.session.commit()
    return jsonify({'deleted_count': count}), 200
```

---

## Event Flow

### Member Removal
```
1. Leader clicks "Remove" on member
2. DELETE /api/teams/<team_id>/members/<user_id>
3. team-service:
   - Calls user-service to remove role
   - Calls task-service to unassign tasks
   - Publishes member.removed event
4. All connected clients receive SSE update
5. Removed user sees "Access revoked" notification
```

### Team Deletion
```
1. Admin clicks "Delete Team"
2. DELETE /api/teams/<team_id>
3. team-service:
   - Sets team=null on all projects (orphan)
   - Calls user-service to delete all team_roles
   - Deletes team document
   - Publishes team.deleted event
4. All connected clients receive SSE update
5. Former team members see team removed from their list
```
