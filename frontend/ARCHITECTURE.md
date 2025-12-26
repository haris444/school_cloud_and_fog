# Frontend Architecture

React 18 + Vite single-page application with React Router 6 for navigation.

## Tech Stack

- **React 18.2.0** - UI library
- **React Router 6.21.0** - Client-side routing
- **Vite 5.0.8** - Build tool with HMR
- **Plain CSS** - No CSS framework

## Directory Structure

```
src/
├── main.jsx            # Entry point, renders App
├── App.jsx             # Router configuration
├── context/
│   └── AuthContext.jsx # Global auth state (token, user)
├── services/
│   └── api.js          # API helper functions
├── config/
│   └── colors.js       # Color constants
├── pages/              # Route-level components
│   ├── LoginPage.jsx
│   ├── SignupPage.jsx
│   ├── DashboardPage.jsx
│   ├── TeamsPage.jsx
│   ├── TeamDetailPage.jsx
│   ├── ProjectPage.jsx
│   ├── TaskDetailPage.jsx
│   ├── TaskEditPage.jsx
│   ├── MyTasksPage.jsx
│   └── AdminPage.jsx
└── components/         # Reusable components
    ├── Layout.jsx
    ├── Navbar.jsx
    ├── ProtectedRoute.jsx
    ├── LoadingSpinner.jsx
    ├── ErrorMessage.jsx
    ├── StatusBadge.jsx
    ├── PriorityBadge.jsx
    ├── TaskCard.jsx
    ├── TaskForm.jsx
    ├── TeamCard.jsx
    ├── TeamForm.jsx
    ├── CommentList.jsx
    └── CommentForm.jsx
```

## Routing

| Path | Component | Access |
|------|-----------|--------|
| `/login` | LoginPage | Public |
| `/signup` | SignupPage | Public |
| `/`, `/dashboard` | DashboardPage | Protected |
| `/teams` | TeamsPage | Protected |
| `/teams/:teamId` | TeamDetailPage | Protected |
| `/projects/:projectId` | ProjectPage | Protected |
| `/tasks/:taskId` | TaskDetailPage | Protected |
| `/tasks/:taskId/edit` | TaskEditPage | Protected |
| `/my-tasks` | MyTasksPage | Protected |
| `/admin` | AdminPage | Protected |

## Authentication Flow

```jsx
// AuthContext provides:
const { user, token, login, logout, isLoading } = useAuth();

// ProtectedRoute wraps authenticated pages
<ProtectedRoute>
  <Layout>
    <PageComponent />
  </Layout>
</ProtectedRoute>
```

**Token storage**: localStorage (`pms_token`, `pms_user`)

## API Communication

All API calls go through Nginx gateway at `/api/*`:

```javascript
// services/api.js pattern
const API_BASE = '/api';

async function fetchWithAuth(url, options = {}) {
  const token = localStorage.getItem('pms_token');
  return fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  });
}
```

## Key Components

### Layout.jsx
Wraps authenticated pages with Navbar and container styling.

### ProtectedRoute.jsx
Redirects to `/login` if no token; shows loading during auth check.

### AuthContext.jsx
- Stores user + token in state and localStorage
- Provides `login(token, user)` and `logout()` functions
- Fetches fresh `/me` data on mount if token exists

### TaskCard.jsx / TaskForm.jsx
Display and edit task data with status/priority badges.

### TeamCard.jsx / TeamForm.jsx
Display and create/edit teams.

## Page Responsibilities

| Page | Features |
|------|----------|
| **DashboardPage** | Stats overview, recent tasks, team list |
| **TeamsPage** | List user's teams, create team (admin) |
| **TeamDetailPage** | Team info, members, projects, member management |
| **ProjectPage** | Task list (Kanban-style), create task (leader) |
| **TaskDetailPage** | Full task view, comments, status update |
| **TaskEditPage** | Edit task form (leader only) |
| **MyTasksPage** | Tasks assigned to current user |
| **AdminPage** | User management, team management |

## Vite Configuration

```javascript
// vite.config.js
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    watch: { usePolling: true }  // For Docker
  }
});
```

## Docker Notes

- Container runs on port 3000
- Volume mount: `./frontend:/app` (excludes node_modules)
- `CHOKIDAR_USEPOLLING=true` for file watch in Docker
- Nginx proxies `/` to frontend with WebSocket support for HMR
