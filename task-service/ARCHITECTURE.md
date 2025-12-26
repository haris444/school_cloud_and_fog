# Task Service Architecture

Flask service managing tasks and comments. Uses MongoDB with mongoengine ORM.

## Database Schema (MongoDB)

```javascript
// tasks collection
{
  _id: ObjectId,
  title: String,         // max 200 chars
  description: String,   // optional, max 2000 chars
  status: String,        // 'TODO', 'IN_PROGRESS', 'DONE'
  priority: String,      // 'LOW', 'MEDIUM', 'HIGH'
  project_id: String,    // MongoDB ObjectId as string
  assignee_id: Integer,  // PostgreSQL User.id (nullable)
  created_by: Integer,   // PostgreSQL User.id
  due_date: Date,        // optional
  created_at: DateTime,
  updated_at: DateTime
}

// comments collection
{
  _id: ObjectId,
  task_id: String,       // MongoDB ObjectId as string
  author_id: Integer,    // PostgreSQL User.id
  text: String,          // max 2000 chars
  created_at: DateTime
}
```

## Key Files

| File | Purpose |
|------|---------|
| `__init__.py` | Flask app with task/comment route handlers |
| `models.py` | mongoengine Document classes (Task, Comment) |
| `auth.py` | JWT verification, current user helpers |
| `db.py` | MongoDB connection via mongoengine |
| `team_client.py` | HTTP client for Team Service calls |

## Endpoints

### Tasks
- `GET /` - List tasks with filters (project_id, status, priority, assignee_id, overdue)
- `POST /` - Create task (leader only)
- `GET /<task_id>` - Task details (team member)
- `PUT /<task_id>` - Update task (leader only)
- `PUT /<task_id>/status` - Change status (assignee/leader/admin)
- `DELETE /<task_id>` - Delete task + comments (leader only)
- `PUT /<task_id>/assign` - Assign/unassign task (leader only)
- `GET /my-tasks` - Tasks assigned to current user

### Comments
- `GET /<task_id>/comments` - List comments (team member)
- `POST /<task_id>/comments` - Add comment (team member)
- `DELETE /<task_id>/comments/<comment_id>` - Delete (author/leader/admin)

### Internal (for Team Service)
- `DELETE /internal/tasks/project/<project_id>` - Delete all project tasks
- `PUT /internal/tasks/unassign/<user_id>?team_id=X` - Unassign user from team's tasks

## Service Dependencies

### Calls to Team Service (`team_client.py`)
- `get_project(project_id, token)` - Validate project exists, get team_id
- `get_project_team_members(project_id, token)` - Get team members for access checks
- `is_user_team_member(project_id, user_id, token)` - Validate assignee

### Calls to User Service (direct HTTP)
- `GET /internal/users/<user_id>` - Get user details for name resolution

## User Name Resolution

Tasks and comments are enriched with user names before returning:

```python
def enrich_task(task_dict, user_cache):
    task_dict['assignee_name'] = get_user_name(assignee_id, user_cache)
    return task_dict

def build_user_cache_from_team(project_id, token):
    # Fetches all team members once, caches for multiple tasks
    members = team_client.get_project_team_members(project_id, token)
    return {m['id']: m for m in members}
```

## Permission Logic

| Action | Who Can Do It |
|--------|---------------|
| Create task | Team leader |
| Update task fields | Team leader |
| Update task status | Assignee, leader, or admin |
| Delete task | Team leader |
| Assign task | Team leader |
| View task | Team member |
| Add comment | Team member |
| Delete comment | Comment author, leader, or admin |

## Important Behaviors

1. **Status values** - Only 3 states: TODO, IN_PROGRESS, DONE (not 5 as in spec)
2. **Priority values** - LOW, MEDIUM, HIGH
3. **Overdue filter** - `?overdue=true` returns tasks past due_date, not DONE
4. **Cascade delete** - Deleting task removes all its comments
5. **Access checks** - Uses Team Service to verify project membership
6. **Name caching** - Builds per-project user cache to reduce API calls
