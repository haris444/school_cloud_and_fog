# Team Service Architecture

Flask service managing teams and projects. Uses MongoDB with mongoengine ORM.

## Database Schema (MongoDB)

```javascript
// teams collection
{
  _id: ObjectId,
  name: String,        // unique, max 100 chars
  description: String, // optional, max 500 chars
  created_at: DateTime
}

// projects collection
{
  _id: ObjectId,
  name: String,         // max 100 chars
  description: String,  // optional, max 500 chars
  team: ObjectId,       // reference to teams
  status: String,       // 'ACTIVE', 'COMPLETED', 'ARCHIVED'
  created_at: DateTime
}
```

## Key Files

| File | Purpose |
|------|---------|
| `__init__.py` | Flask app with team/project route handlers |
| `models.py` | mongoengine Document classes (Team, Project) |
| `auth.py` | JWT verification, permission decorators |
| `db.py` | MongoDB connection via mongoengine |
| `user_client.py` | HTTP client for User Service calls |

## Endpoints

### Teams
- `GET /` - List teams (admins: all, users: their teams only)
- `POST /` - Create team with initial leader (admin only)
- `GET /<team_id>` - Team details with member list (member)
- `PUT /<team_id>` - Update team (leader/admin)
- `DELETE /<team_id>` - Delete team with cascade (admin only)

### Team Members
- `POST /<team_id>/members` - Add member (leader)
- `DELETE /<team_id>/members/<user_id>` - Remove member (leader)
- `PUT /<team_id>/members/<user_id>/role` - Change role (leader)

### Projects
- `POST /<team_id>/projects` - Create project (leader)
- `GET /<team_id>/projects` - List team's projects (member)
- `GET /projects/<project_id>` - Project details (member)
- `PUT /projects/<project_id>` - Update project (leader)
- `PUT /projects/<project_id>/status` - Change status (leader)
- `DELETE /projects/<project_id>` - Delete project + tasks (leader)

### Internal (for Task Service)
- `GET /internal/projects/<project_id>` - Project details
- `GET /internal/projects/<project_id>/team-members` - Team members for project

## Service Dependencies

### Calls to User Service (`user_client.py`)
- `get_user(user_id)` - Validate user exists/active
- `get_team_members(team_id, token)` - List team members with roles
- `get_user_team_roles(user_id, token)` - User's team memberships
- `add_team_role(user_id, team_id, role)` - Add user to team
- `update_team_role(user_id, team_id, role)` - Change user's role
- `remove_team_role(user_id, team_id)` - Remove user from team
- `remove_all_team_roles(team_id)` - Delete all roles for team

### Calls to Task Service
- `delete_project_tasks(project_id)` - Cascade delete on project deletion

## Permission Decorators

```python
@jwt_required          # Any authenticated user
@admin_required        # is_admin == True
@leader_required('team_id')  # LEADER role in specified team
@member_required('team_id')  # Any role in specified team
```

## Important Behaviors

1. **Fresh role data** - Always fetches team roles from User Service, never from JWT
2. **Team creation** - Requires `leader_id`; creates team + assigns leader role
3. **Last leader protection** - Cannot remove/demote if only 1 leader remains
4. **Cascade on team delete** - Deletes all projects + removes all team roles
5. **Cascade on project delete** - Calls Task Service to delete associated tasks
