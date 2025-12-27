# API Contract: Projects Visibility (Bucket 5)

## List All Accessible Projects

**Endpoint**: `GET /api/teams/projects`
**Service**: team-service
**Auth**: JWT required

### Request
```
GET /api/teams/projects
Authorization: Bearer <jwt_token>
```

### Query Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| include_orphaned | boolean | Include orphaned projects (admin only, default: true for admins) |

### Response - Admin (200)
```json
{
  "projects": [
    {
      "id": "507f1f77bcf86cd799439011",
      "name": "Website Redesign",
      "description": "Frontend overhaul",
      "status": "ACTIVE",
      "team_id": "507f1f77bcf86cd799439012",
      "team_name": "Alpha Team",
      "task_count": 15,
      "created_at": "2025-12-01T10:00:00Z"
    },
    {
      "id": "507f1f77bcf86cd799439013",
      "name": "Legacy Migration",
      "description": "Old system data",
      "status": "COMPLETED",
      "team_id": null,
      "team_name": null,
      "is_orphaned": true,
      "task_count": 8,
      "created_at": "2025-11-15T10:00:00Z"
    }
  ],
  "total": 2
}
```

### Response - Regular User (200)
```json
{
  "projects": [
    {
      "id": "507f1f77bcf86cd799439011",
      "name": "Website Redesign",
      "description": "Frontend overhaul",
      "status": "ACTIVE",
      "team_id": "507f1f77bcf86cd799439012",
      "team_name": "Alpha Team",
      "task_count": 15,
      "created_at": "2025-12-01T10:00:00Z"
    }
  ],
  "total": 1
}
```

### Behavior
1. If admin: return all projects (including orphaned with `team=null`)
2. If regular user: return projects from teams they belong to
3. Orphaned projects have `is_orphaned: true` and `team_name: null`

---

## Implementation Logic

```python
@app.route('/projects', methods=['GET'])
@jwt_required
def list_all_projects():
    user = get_current_user()

    if user['is_admin']:
        # Admin sees all projects
        projects = Project.objects()
    else:
        # Regular user sees projects from their teams only
        team_ids = [role['team_id'] for role in user.get('team_roles', [])]
        if not team_ids:
            return jsonify({'projects': [], 'total': 0}), 200
        projects = Project.objects(team__in=team_ids)

    result = []
    for project in projects:
        project_dict = project.to_dict()
        project_dict['is_orphaned'] = project.team is None
        project_dict['team_name'] = project.team.name if project.team else None
        result.append(project_dict)

    return jsonify({'projects': result, 'total': len(result)}), 200
```

---

## Frontend: ProjectsPage.jsx

### Route
```jsx
// App.jsx
<Route path="/projects" element={<ProjectsPage />} />
```

### Navigation
```jsx
// Sidebar.jsx or Navigation component
<NavLink to="/projects">Projects</NavLink>
```

### Page Layout
```jsx
function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    fetchAllProjects().then(data => setProjects(data.projects));
  }, []);

  return (
    <div>
      <h1>Projects</h1>
      <div className="project-grid">
        {projects.map(project => (
          <ProjectCard
            key={project.id}
            project={project}
            showTeamBadge={true}
            showOrphanedBadge={project.is_orphaned}
          />
        ))}
      </div>
    </div>
  );
}
```

### ProjectCard Enhancement
- Show team name badge (or "No Team" for orphaned)
- Orphaned projects have distinct visual indicator (gray border, warning icon)

---

## Live Updates

Projects page subscribes to:
- `project.created` - Add new project to list
- `project.updated` - Update project in list
- `project.deleted` - Remove project from list
- `team.deleted` - Mark affected projects as orphaned
