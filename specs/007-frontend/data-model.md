# Data Model: React Frontend Application

**Feature**: 007-frontend
**Date**: 2025-12-26

## Frontend State Structure

### Auth Context State

```javascript
{
  user: {
    id: number,
    username: string,
    email: string,
    first_name: string,
    last_name: string,
    is_admin: boolean,
    is_active: boolean
  } | null,
  token: string | null,
  loading: boolean,
  isAuthenticated: boolean
}
```

### API Response Types

#### User

```javascript
{
  id: number,
  username: string,
  email: string,
  first_name: string,
  last_name: string,
  is_admin: boolean,
  is_active: boolean
}
```

#### Team

```javascript
{
  id: string,
  name: string,
  description: string | null,
  created_at: string,
  member_count: number,
  project_count: number,
  members: [
    {
      id: number,
      username: string,
      first_name: string,
      last_name: string,
      role: 'LEADER' | 'MEMBER'
    }
  ]
}
```

#### Project

```javascript
{
  id: string,
  name: string,
  description: string | null,
  team_id: string,
  status: 'ACTIVE' | 'COMPLETED' | 'ARCHIVED',
  task_count: number,
  created_at: string
}
```

#### Task

```javascript
{
  id: string,
  title: string,
  description: string | null,
  status: 'TODO' | 'IN_PROGRESS' | 'DONE',
  priority: 'LOW' | 'MEDIUM' | 'HIGH',
  project_id: string,
  assignee_id: number | null,
  created_by: number,
  due_date: string | null,  // YYYY-MM-DD
  is_overdue: boolean,
  created_at: string,
  updated_at: string
}
```

#### Comment

```javascript
{
  id: string,
  task_id: string,
  author_id: number,
  text: string,
  created_at: string
}
```

## Color Configuration

```javascript
// frontend/src/config/colors.js
export const colors = {
  // Primary palette
  primary: '#2563eb',
  primaryHover: '#1d4ed8',
  primaryLight: '#dbeafe',

  // Status colors
  status: {
    TODO: '#6b7280',
    IN_PROGRESS: '#f59e0b',
    DONE: '#10b981'
  },

  // Priority colors
  priority: {
    LOW: '#6b7280',
    MEDIUM: '#f59e0b',
    HIGH: '#ef4444'
  },

  // UI colors
  background: '#f9fafb',
  surface: '#ffffff',
  border: '#e5e7eb',
  text: '#111827',
  textSecondary: '#6b7280',
  textMuted: '#9ca3af',

  // Feedback
  error: '#ef4444',
  errorLight: '#fee2e2',
  success: '#10b981',
  successLight: '#d1fae5',
  warning: '#f59e0b',
  warningLight: '#fef3c7',

  // Role badges
  role: {
    ADMIN: '#7c3aed',
    LEADER: '#2563eb',
    MEMBER: '#6b7280'
  },

  // Overdue
  overdue: '#ef4444',
  overdueLight: '#fee2e2'
};
```

## Component Props

### TaskCard

```javascript
{
  task: Task,
  onStatusChange?: (taskId, newStatus) => void,
  onEdit?: (task) => void,
  showProject?: boolean
}
```

### TeamCard

```javascript
{
  team: Team,
  onClick?: (team) => void
}
```

### StatusBadge

```javascript
{
  status: 'TODO' | 'IN_PROGRESS' | 'DONE',
  size?: 'sm' | 'md'
}
```

### PriorityBadge

```javascript
{
  priority: 'LOW' | 'MEDIUM' | 'HIGH',
  size?: 'sm' | 'md'
}
```

### CommentList

```javascript
{
  comments: Comment[],
  currentUserId: number,
  isLeader: boolean,
  onDelete?: (commentId) => void
}
```

## Page Data Requirements

| Page | Data Needed | API Calls |
|------|-------------|-----------|
| Dashboard | Teams, My Tasks | GET /teams, GET /tasks/my-tasks |
| Teams | Teams list | GET /teams |
| Team Detail | Team, Projects | GET /teams/:id, GET /teams/:id/projects |
| Project | Tasks | GET /tasks?project_id=X |
| Task Detail | Task, Comments | GET /tasks/:id, GET /tasks/:id/comments |
| My Tasks | Assigned tasks | GET /tasks/my-tasks |
| Admin | Users, Teams | GET /users, GET /teams |
