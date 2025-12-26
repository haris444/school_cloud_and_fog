# Research: React Frontend Application

**Feature**: 007-frontend
**Date**: 2025-12-26

## Decision 1: Routing Library

**Decision**: Use React Router DOM v6

**Rationale**: Industry standard for React SPAs, declarative routing, built-in support for protected routes and nested layouts.

**Alternatives Considered**:
- TanStack Router - Overkill for this scope
- No router (manual) - Would complicate navigation significantly

## Decision 2: State Management

**Decision**: Use React Context API for global auth state, local state for everything else.

**Rationale**:
- Auth state needs to be globally accessible
- Other state (teams, tasks) is page-scoped
- No need for Redux/Zustand complexity

**Alternatives Considered**:
- Redux - Over-engineered for this scope
- Zustand - Good but adds dependency we don't need
- Jotai - Same reasoning

## Decision 3: API Client

**Decision**: Use native Fetch API with a wrapper module.

**Rationale**:
- Fetch is built into browsers, no extra dependency
- Easy to add JWT header injection
- Sufficient for REST API consumption

**Alternatives Considered**:
- Axios - Adds dependency we don't strictly need
- TanStack Query - Overkill, adds caching complexity

## Decision 4: Styling Approach

**Decision**: CSS-in-JS with inline styles using centralized color config.

**Rationale**:
- No build configuration needed
- Colors are centralized in config/colors.js
- Components are self-contained
- Easy to maintain consistency

**Alternatives Considered**:
- Tailwind CSS - Requires setup, learning curve
- CSS Modules - Good but more files to manage
- Styled Components - Adds dependency

## Decision 5: Form Handling

**Decision**: Use controlled components with local state.

**Rationale**:
- Simple forms (login, signup, task create)
- No complex validation requirements
- React's built-in form handling is sufficient

**Alternatives Considered**:
- React Hook Form - Overkill for simple forms
- Formik - Same reasoning

## Decision 6: Authentication Flow

**Decision**: JWT stored in localStorage, included in Authorization header.

**Rationale**:
- Matches backend implementation
- Simple to implement
- Token persists across browser refresh

**Implementation**:
1. Login → Store token in localStorage
2. API calls → Read token, add to header
3. 401 response → Clear token, redirect to login
4. Logout → Clear token from localStorage

## Decision 7: Project Structure

**Decision**: Feature-based organization with shared components.

```
src/
├── config/      # App configuration (colors, constants)
├── context/     # React contexts (auth)
├── services/    # API calls
├── components/  # Reusable UI components
└── pages/       # Route-level components
```

**Rationale**: Clear separation of concerns, easy to navigate, scalable.

## Decision 8: Error Handling

**Decision**: Try-catch in API calls, display errors via UI components.

**Rationale**:
- Simple and effective
- User sees clear error messages
- No global error boundary needed for this scope

## API Endpoints Reference

### User Service (`/api/users`)
- POST `/login` - Login
- POST `/register` - Signup
- GET `/me` - Current user
- GET `/` - All users (admin)
- PUT `/:id/activate` - Activate user
- PUT `/:id/role` - Change role

### Team Service (`/api/teams`)
- GET `/` - List teams
- POST `/` - Create team (admin)
- GET `/:id` - Team details
- PUT `/:id` - Update team
- DELETE `/:id` - Delete team
- POST `/:id/members` - Add member
- DELETE `/:id/members/:userId` - Remove member
- GET `/:id/projects` - Team projects
- POST `/:id/projects` - Create project

### Task Service (`/api/tasks`)
- GET `/` - List tasks (with filters)
- POST `/` - Create task
- GET `/:id` - Task details
- PUT `/:id` - Update task
- DELETE `/:id` - Delete task
- PUT `/:id/status` - Update status
- GET `/my-tasks` - User's tasks
- GET `/:id/comments` - List comments
- POST `/:id/comments` - Add comment
- DELETE `/:id/comments/:commentId` - Delete comment
