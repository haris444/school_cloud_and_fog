# Project Management System (PMS) - Technical Specifications

## Project Overview

A simplified Jira-like web application for managing teams and tasks using a microservices architecture. The system supports different user roles, task management, comments, file attachments, and notifications.

**Course:** Cloud and Fog Computing Services (PLH513)
**Due Date:** January 9, 2026

---

## Architecture

### System Architecture

```
                         ┌─────────────────┐
                         │   Nginx         │
                         │   (Gateway)     │
                         │   Port 80       │
                         └────────┬────────┘
                                  │
                ┌─────────────────┼─────────────────┐
                │                 │                 │
                ▼                 ▼                 ▼
         ┌─────────────┐   ┌─────────────┐   ┌─────────────┐
         │    User     │   │    Team     │   │    Task     │
         │   Service   │   │   Service   │   │   Service   │
         │  Port 5001  │   │  Port 5002  │   │  Port 5003  │
         └──────┬──────┘   └──────┬──────┘   └──────┬──────┘
                │                 │                 │
                ▼                 └────────┬────────┘
         ┌─────────────┐                   ▼
         │ PostgreSQL  │           ┌─────────────┐
         │  Port 5432  │           │   MongoDB   │
         └─────────────┘           │ Port 27017  │
                                   └─────────────┘
```

### Data Hierarchy

```
Team
 └── Project
      └── Task
           ├── Comments[]
           └── Attachments[]
```

### Architecture Decisions

| Decision | Choice |
|----------|--------|
| Architecture Pattern | Microservices |
| API Gateway | Nginx (Reverse Proxy) |
| Inter-Service Communication | Minimized, services are mostly independent |
| Repository Structure | Monorepo |

---

## Technology Stack

### Backend

| Component | Technology |
|-----------|------------|
| Language | Python 3.x |
| Framework | Flask |
| User Service DB | PostgreSQL |
| Team/Task Service DB | MongoDB |

### Frontend

| Component | Technology |
|-----------|------------|
| Framework | React |
| Build Tool | Vite |
| Charts | Chart.js or Recharts |

### Infrastructure

| Component | Technology |
|-----------|------------|
| Containerization | Docker |
| Orchestration | Docker Compose |
| Reverse Proxy | Nginx |
| Cloud Platform | Google Cloud Platform (GCP) |

---

## Port Configuration

| Service | Internal Port | External (Host) Port |
|---------|---------------|----------------------|
| Nginx (Gateway) | 80 | 80 |
| Frontend (React) | 3000 | 3000 |
| User Service | 5000 | 5001 |
| Team Service | 5000 | 5002 |
| Task Service | 5000 | 5003 |
| PostgreSQL | 5432 | 5432 |
| MongoDB | 27017 | 27017 |

---

## Authentication & Security

| Aspect | Implementation |
|--------|----------------|
| Strategy | Stateless JWT (JSON Web Token) |
| Secret Key | Shared `JWT_SECRET_KEY` environment variable across all services |
| Token Verification | Each service verifies tokens locally |
| Authorization | User info and roles embedded in JWT payload |
| Password Hashing | Werkzeug (Flask built-in, pbkdf2) |

### JWT Payload Structure

```json
{
  "user_id": 1,
  "username": "john_doe",
  "is_admin": false,
  "is_active": true,
  "team_roles": [
    { "team_id": "507f1f77bcf86cd799439011", "role": "LEADER" },
    { "team_id": "507f1f77bcf86cd799439012", "role": "MEMBER" }
  ],
  "exp": 1234567890
}
```

---

## User Roles & Permissions

### Role Structure

```
User
├── is_admin: true/false (system-wide)
└── team_roles[] (per-team)
    ├── Team A: LEADER
    ├── Team B: MEMBER
    └── Team C: LEADER
```

### Admin (System-Wide Flag: is_admin = true)
- Manage all users (approve, deactivate, change admin status)
- Create and delete teams
- Assign initial team leader when creating a team
- View all projects and tasks (read-only)

### Team Leader (Per-Team Role)
- Manage their team (add/remove members, edit team info)
- Create, edit, delete, and assign tasks within their team
- Add comments and attachments to tasks
- Monitor team progress
- Promote members to leader or demote leaders to members

### Team Member (Per-Team Role)
- View teams they belong to
- View and update their assigned tasks
- Add comments and attachments to their tasks
- View notifications for changes and deadlines

> **Note:** A user can have different roles in different teams. For example, a user could be a LEADER in "Project Alpha" and a MEMBER in "Project Beta".

---

## Data Models

### User (PostgreSQL)

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | Primary key, auto-increment |
| username | String | Unique username |
| email | String | Unique email address |
| password | String | Hashed password (werkzeug) |
| first_name | String | User's first name |
| last_name | String | User's last name |
| is_admin | Boolean | System-wide admin privileges |
| is_active | Boolean | Account activation status |

### TeamRole (PostgreSQL)

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | Primary key, auto-increment |
| user_id | Integer | Foreign key to User.id |
| team_id | String | MongoDB Team ObjectId (stored as string) |
| role | Enum | LEADER, MEMBER |

> **Note:** A user's role is determined per-team. Admin is a system-wide privilege separate from team roles. A user can be a LEADER in one team and a MEMBER in another.

### Team (MongoDB)

| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary key |
| name | String | Team name |
| description | String | Team description |
| created_at | DateTime | Creation timestamp |

> **Note:** Team membership and roles are stored in the TeamRole table (PostgreSQL). To get team members, query TeamRole where team_id matches.

### Project (MongoDB)

| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary key |
| name | String | Project name |
| description | String | Project description |
| team_id | ObjectId | Reference to Team._id |
| status | Enum | ACTIVE, COMPLETED, ARCHIVED |
| created_at | DateTime | Creation timestamp |

> **Note:** Projects group related tasks within a team. A team can have multiple projects.

### Task (MongoDB)

| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary key |
| title | String | Task title |
| description | String | Task description |
| created_by | Integer | Reference to User.id |
| assigned_to | Integer | Reference to User.id |
| project_id | ObjectId | Reference to Project._id |
| status | Enum | TODO, IN_PROGRESS, DONE, BLOCKED, REVIEW |
| priority | Enum | LOW, MEDIUM, HIGH |
| due_date | DateTime | Task deadline |
| estimated_hours | Float | Estimated time to complete |
| actual_hours | Float | Actual time spent |
| created_at | DateTime | Creation timestamp |

> **Note:** Tasks belong to a Project. To get the Team, look up the Project's team_id.

### Comment (MongoDB)

| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary key |
| text | String | Comment content |
| created_at | DateTime | Creation timestamp |
| author_id | Integer | Reference to User.id |
| task_id | ObjectId | Reference to Task._id |

### Attachment (MongoDB)

| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary key |
| filename | String | Original filename |
| stored_path | String | Path in storage volume |
| uploaded_at | DateTime | Upload timestamp |
| uploaded_by | Integer | Reference to User.id |
| task_id | ObjectId | Reference to Task._id (optional) |
| comment_id | ObjectId | Reference to Comment._id (optional) |

---

## API Endpoints

### User Service (Port 5001)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /api/users/signup | Register new user | Public |
| POST | /api/users/login | Authenticate user | Public |
| GET | /api/users/me | Get current user profile | Authenticated |
| GET | /api/users | List all users | Admin |
| GET | /api/users/:id | Get user by ID | Admin/Leader |
| PUT | /api/users/:id/activate | Activate user | Admin |
| PUT | /api/users/:id/deactivate | Deactivate user | Admin |
| PUT | /api/users/:id/admin | Toggle admin status | Admin |
| DELETE | /api/users/:id | Delete user | Admin |
| GET | /api/users/:id/teams | Get user's team roles | Authenticated |
| GET | /api/users/team/:teamId | Get users in a team | Team Member |

### Team Service (Port 5002)

**Team Endpoints:**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /api/teams | Create team (with initial leader) | Admin |
| GET | /api/teams | List teams | Authenticated |
| GET | /api/teams/:id | Get team details | Team Member |
| PUT | /api/teams/:id | Update team info | Leader/Admin |
| DELETE | /api/teams/:id | Delete team | Admin |
| POST | /api/teams/:id/members | Add member to team | Leader |
| DELETE | /api/teams/:id/members/:userId | Remove member from team | Leader |
| PUT | /api/teams/:id/members/:userId/role | Change member role (LEADER/MEMBER) | Leader |

**Project Endpoints:**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /api/teams/:teamId/projects | Create project in team | Leader |
| GET | /api/teams/:teamId/projects | List projects in team | Team Member |
| GET | /api/projects/:id | Get project details | Team Member |
| PUT | /api/projects/:id | Update project info | Leader |
| PUT | /api/projects/:id/status | Change project status | Leader |
| DELETE | /api/projects/:id | Delete project | Leader |

### Task Service (Port 5003)

**Task Endpoints:**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /api/projects/:projectId/tasks | Create task in project | Leader |
| GET | /api/projects/:projectId/tasks | List tasks in project | Team Member |
| GET | /api/tasks | List all user's tasks (filterable) | Authenticated |
| GET | /api/tasks/:id | Get task details | Team Member |
| PUT | /api/tasks/:id | Update task | Leader |
| PATCH | /api/tasks/:id/status | Change task status | Leader/Assignee |
| DELETE | /api/tasks/:id | Delete task | Leader |

**Comment Endpoints:**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /api/tasks/:id/comments | Add comment | Team Member |
| GET | /api/tasks/:id/comments | List comments | Team Member |
| DELETE | /api/tasks/:id/comments/:commentId | Delete comment | Comment Author |

**Attachment Endpoints:**

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /api/tasks/:id/attachments | Upload attachment | Team Member |
| GET | /api/tasks/:id/attachments | List attachments | Team Member |
| GET | /api/tasks/:id/attachments/:attachmentId | Download attachment | Team Member |
| DELETE | /api/tasks/:id/attachments/:attachmentId | Delete attachment | Uploader/Leader |

---

## Frontend Pages

### 1. Login / Signup Page
- User authentication with username/email and password
- New account registration
- Pending approval message display

### 2. Dashboard
- Overview of teams, projects, and tasks
- Statistics:
  - Number of teams and projects
  - Tasks by status (TODO, IN_PROGRESS, DONE, BLOCKED, REVIEW)
  - Personal tasks
- **Charts and progress bars for visual representation**

### 3. Teams Page
- List of user's teams
- Team details: name, leader, member count, project count
- Admin/Leader actions: create team, edit, manage members

### 4. Team Details Page
- Team information: name, description, leader, members
- **List of projects** within the team
- Project info: name, status, task count
- Leader actions: create project, manage members

### 5. Project Page
- Project information: name, description, status
- **Task list/grid (Kanban board style)**
- Task info: title, assignee, status, due date, priority
- Leader actions: create task, edit project

### 6. Task Detail Page
- Full task details
- Comments section
- Attachments section
- Time tracking (estimated/actual hours)
- Status change functionality (based on role)

### 7. My Tasks Page
- Personal task list across all projects
- Quick status change
- Link to task details

### 8. Admin Panel
- User management: list, approve, toggle admin, deactivate
- Team management: list, create, delete
- System overview

### Navigation Flow

```
Login → Dashboard
           │
           ├── Teams Page → Team Details → Project Page → Task Detail
           │                     │
           │                     └── (Projects list)
           │
           ├── My Tasks → Task Detail
           │
           └── Admin Panel (if admin)
```

---

## Feature Scope

### Required Features
- [x] User registration and login
- [x] Admin user approval workflow
- [x] Role-based access control (per-team roles)
- [x] Team CRUD operations
- [x] Project CRUD operations (within teams)
- [x] Task CRUD operations (within projects)
- [x] Task status workflow (TODO → IN_PROGRESS → DONE/BLOCKED/REVIEW)
- [x] Comments on tasks
- [x] Synchronous notifications (polling)

### Bonus Features
- [x] File attachments on tasks and comments (10MB max)
- [x] Dashboard charts and progress bars
- [x] Time tracking (estimated/actual hours)
- [ ] Real-time notifications (WebSocket/Kafka) - NOT IMPLEMENTING

---

## Data Integrity Strategy

| Aspect | Approach |
|--------|----------|
| Cross-DB References | Store PostgreSQL User.id in MongoDB documents |
| Foreign Key Enforcement | Not enforced in MongoDB |
| Missing References | Frontend handles gracefully ("Unknown User") |
| Consistency Model | Eventual consistency accepted |

---

## File Upload Configuration

| Setting | Value |
|---------|-------|
| Max File Size | 10 MB |
| Storage | Docker shared volume (`./uploads`) |
| Path Structure | `/uploads/{task_id}/{filename}` |

---

## Notification System

| Aspect | Implementation |
|--------|----------------|
| Delivery Method | Client-side polling (no WebSocket) |
| Storage | TBD (likely MongoDB collection) |
| Triggers | Task assignment, new comments, approaching deadlines |

---

## Development Workflow

| Aspect | Configuration |
|--------|---------------|
| Docker Setup | Docker Compose with bind mounts |
| Hot Reloading | Enabled via volume mounts |
| Line Endings | LF (not CRLF) for Windows compatibility |
| Environment | Variables in `.env` file |

---

## Implementation Roadmap

### Phase 0: Skeleton
- Docker infrastructure setup
- "Hello World" Flask apps
- React Vite skeleton
- Database containers

### Phase 1: Identity
- User Service implementation
- PostgreSQL schema
- Login/Signup with JWT
- Admin user seeding

### Phase 2: Organization
- Team Service implementation
- MongoDB setup
- Team CRUD operations
- Member management

### Phase 3: Work
- Task Service implementation
- Task CRUD operations
- Comments functionality
- Status workflow

### Phase 4: Polish
- Nginx routing configuration
- File upload system
- Dashboard charts
- Notifications (polling)
- UI refinements

### Phase 5: Deployment
- GCP Ubuntu VM setup
- Docker installation on VM
- Application deployment
- Port exposure and access

---

## Sample Data

Sample data will be created manually and includes:
- 1 Admin user (seeded)
- Team Leaders and Members
- Sample teams
- Sample tasks with various statuses

---

## Project Structure

```
project/
├── docker-compose.yml
├── .env
├── nginx/
│   └── nginx.conf
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
├── user-service/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
├── team-service/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
├── task-service/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
└── uploads/
```

---

## Environment Variables

```env
# JWT Configuration
JWT_SECRET_KEY=your-secret-key-here

# PostgreSQL (User Service)
POSTGRES_USER=pms_user
POSTGRES_PASSWORD=pms_password
POSTGRES_DB=pms_users

# MongoDB (Team & Task Services)
MONGO_URI=mongodb://mongodb:27017
MONGO_DB=pms_data

# Service URLs (for inter-service communication if needed)
USER_SERVICE_URL=http://user-service:5000
TEAM_SERVICE_URL=http://team-service:5000
TASK_SERVICE_URL=http://task-service:5000
```
