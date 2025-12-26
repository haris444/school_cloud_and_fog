# Implementation Plan: React Frontend Application

**Branch**: `007-frontend` | **Date**: 2025-12-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/007-frontend/spec.md`

## Summary

Build a React + Vite single-page application for the Project Management System. Features role-based UI for Admin/Leader/Member with pages for authentication, dashboard, teams, projects, tasks, and admin panel. Uses centralized color configuration for consistent theming.

## Technical Context

**Language/Version**: JavaScript (ES2022) + React 18.2
**Primary Dependencies**: React, React Router DOM, Axios (or fetch)
**Storage**: localStorage for JWT token, React state/context for app data
**Testing**: Manual browser testing
**Target Platform**: Modern browsers (Chrome, Firefox, Edge)
**Project Type**: Single-page web application
**Performance Goals**: Page loads under 2 seconds, instant UI feedback
**Constraints**: Must work through Nginx gateway at localhost/api/*
**Scale/Scope**: 7 pages, ~20 components

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Microservices Architecture | PASS | Frontend is a separate service |
| II. API-First Design | PASS | Consumes REST APIs via gateway |
| III. Containerization | PASS | Already has Dockerfile |
| IV. Role-Based Access Control | PASS | UI adapts to user role |
| V. Simplicity First | PASS | Minimal dependencies, no complex state management |

## Project Structure

### Documentation (this feature)

```text
specs/007-frontend/
├── plan.md              # This file
├── research.md          # Technical decisions
├── data-model.md        # Frontend state structure
├── quickstart.md        # Test scenarios
└── tasks.md             # Implementation tasks
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── main.jsx                 # App entry point
│   ├── App.jsx                  # Router setup
│   ├── config/
│   │   └── colors.js            # Centralized color configuration
│   ├── context/
│   │   └── AuthContext.jsx      # Authentication state
│   ├── services/
│   │   └── api.js               # API client with JWT handling
│   ├── components/
│   │   ├── Layout.jsx           # Main layout with nav
│   │   ├── Navbar.jsx           # Navigation bar
│   │   ├── ProtectedRoute.jsx   # Auth guard
│   │   ├── LoadingSpinner.jsx   # Loading indicator
│   │   ├── ErrorMessage.jsx     # Error display
│   │   ├── TaskCard.jsx         # Task display card
│   │   ├── TeamCard.jsx         # Team display card
│   │   ├── CommentList.jsx      # Comments section
│   │   ├── CommentForm.jsx      # Add comment form
│   │   ├── TaskForm.jsx         # Create/edit task
│   │   ├── TeamForm.jsx         # Create/edit team
│   │   ├── UserForm.jsx         # Edit user (admin)
│   │   └── StatusBadge.jsx      # Status/priority badges
│   └── pages/
│       ├── LoginPage.jsx        # Login form
│       ├── SignupPage.jsx       # Registration form
│       ├── DashboardPage.jsx    # Overview with stats
│       ├── TeamsPage.jsx        # Teams list
│       ├── TeamDetailPage.jsx   # Team with projects
│       ├── ProjectPage.jsx      # Project tasks
│       ├── TaskDetailPage.jsx   # Task with comments
│       ├── MyTasksPage.jsx      # User's assigned tasks
│       └── AdminPage.jsx        # Admin panel
├── index.html
├── package.json
├── vite.config.js
└── Dockerfile
```

**Structure Decision**: Standard React SPA structure with config/, context/, services/, components/, pages/ directories. Color configuration centralized in config/colors.js for consistent theming.

## Color Configuration

```javascript
// frontend/src/config/colors.js
export const colors = {
  // Primary palette
  primary: '#2563eb',      // Blue - main actions
  primaryHover: '#1d4ed8',

  // Status colors
  todo: '#6b7280',         // Gray
  inProgress: '#f59e0b',   // Amber
  done: '#10b981',         // Green

  // Priority colors
  low: '#6b7280',          // Gray
  medium: '#f59e0b',       // Amber
  high: '#ef4444',         // Red

  // UI colors
  background: '#f9fafb',
  surface: '#ffffff',
  border: '#e5e7eb',
  text: '#111827',
  textSecondary: '#6b7280',

  // Feedback
  error: '#ef4444',
  success: '#10b981',
  warning: '#f59e0b',

  // Role badges
  admin: '#7c3aed',        // Purple
  leader: '#2563eb',       // Blue
  member: '#6b7280',       // Gray
};
```

## Key Technical Decisions

1. **No external CSS framework** - Use inline styles or CSS modules with color config
2. **React Router v6** - For client-side routing
3. **Context API** - For auth state (no Redux needed for this scope)
4. **Fetch API** - Native, no need for Axios
5. **localStorage** - For JWT token persistence

## Complexity Tracking

No violations - straightforward React SPA with standard patterns.
