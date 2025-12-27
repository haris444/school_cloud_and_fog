# Project Management System (PMS)

A microservices-based project management system built with Flask, React, MongoDB, PostgreSQL, and Redis.

## Architecture

The system consists of the following services:

- **Frontend**: React + Vite application
- **Nginx**: Reverse proxy and API gateway
- **User Service**: User authentication and team role management (PostgreSQL)
- **Team Service**: Team and project management (MongoDB)
- **Task Service**: Task management, comments, and metrics (MongoDB)
- **Redis**: Pub/Sub for real-time event broadcasting

## Prerequisites

- Docker and Docker Compose
- Git

## Quick Start

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd Project
   ```

2. Start all services:
   ```bash
   docker-compose up --build -d
   ```

3. Access the application:
   - Frontend: http://localhost:3000
   - API Gateway: http://localhost:80

4. Default admin credentials:
   - Username: `admin`
   - Password: `admin123`

## Services

### User Service (Port 5000)
- User registration and authentication
- JWT token management
- Team role management (LEADER/MEMBER)

### Team Service (Port 5001)
- Team CRUD operations
- Project management
- Member management

### Task Service (Port 5002)
- Task CRUD operations
- Comments
- Time tracking metrics
- SSE endpoint for live updates

## API Endpoints

### Authentication
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - Login and get JWT token
- `GET /api/users/me` - Get current user info

### Teams
- `GET /api/teams/` - List teams
- `POST /api/teams/` - Create team (admin only)
- `GET /api/teams/<id>` - Get team details
- `PUT /api/teams/<id>` - Update team
- `DELETE /api/teams/<id>` - Delete team

### Projects
- `GET /api/teams/<team_id>/projects` - List projects
- `POST /api/teams/<team_id>/projects` - Create project
- `PUT /api/teams/projects/<id>` - Update project
- `DELETE /api/teams/projects/<id>` - Delete project

### Tasks
- `GET /api/tasks/` - List tasks (with filters)
- `POST /api/tasks/` - Create task
- `GET /api/tasks/<id>` - Get task details
- `PUT /api/tasks/<id>` - Update task
- `DELETE /api/tasks/<id>` - Delete task
- `PUT /api/tasks/<id>/status` - Update task status
- `PUT /api/tasks/<id>/assign` - Assign task
- `GET /api/tasks/my-tasks` - Get assigned tasks

### Comments
- `GET /api/tasks/<task_id>/comments` - List comments
- `POST /api/tasks/<task_id>/comments` - Add comment
- `DELETE /api/tasks/<task_id>/comments/<id>` - Delete comment

### Metrics
- `GET /api/tasks/metrics` - Get project metrics

### Live Updates (SSE)
- `GET /api/tasks/events?token=<jwt>` - Subscribe to real-time events

## Development

### Running Individual Services

```bash
# Start specific services
docker-compose up user-service mongodb -d

# View logs
docker-compose logs -f task-service

# Restart a service
docker-compose restart task-service
```

### Running Migrations

```bash
# Set priority field on existing tasks
docker exec -it task-service python migrations/set_default_priority.py
```

### Environment Variables

Each service uses environment variables configured in `docker-compose.yml`:

- `MONGO_URI` - MongoDB connection string
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET_KEY` - Secret key for JWT tokens
- `REDIS_URL` - Redis connection URL

## Testing

Manual testing can be done via the frontend or using curl:

```bash
# Login
curl -X POST http://localhost/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'

# List teams (with token)
curl http://localhost/api/teams/ \
  -H "Authorization: Bearer <token>"
```

## Troubleshooting

### Services not starting
```bash
# Check container status
docker-compose ps

# Check logs
docker-compose logs <service-name>
```

### Database issues
```bash
# Reset all data
docker-compose down -v
docker-compose up --build -d
```

### Frontend not loading
```bash
# Rebuild frontend
docker-compose build frontend
docker-compose up -d frontend
```
