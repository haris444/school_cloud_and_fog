# Quickstart: Docker Infrastructure

**Feature**: 001-docker-infrastructure
**Date**: 2025-12-26

## Prerequisites

- Docker Desktop (Windows/macOS) or Docker Engine (Linux)
- Docker Compose v2.0+
- Git (for cloning)
- 4GB RAM available for Docker

## Quick Start

### 1. Clone and Setup

```bash
git clone <repository-url>
cd Project
```

### 2. Create Environment File

```bash
cp .env.example .env
```

Or create `.env` manually with:

```env
JWT_SECRET_KEY=your-secret-key-change-in-production
POSTGRES_USER=pms_user
POSTGRES_PASSWORD=pms_password
POSTGRES_DB=pms_users
MONGO_URI=mongodb://mongodb:27017
MONGO_DB=pms_data
```

### 3. Start All Services

```bash
docker-compose up --build
```

Wait for all services to start (approximately 2-3 minutes on first run).

### 4. Verify Services

Open in browser or use curl:

| Service | URL | Expected Response |
|---------|-----|-------------------|
| Frontend | http://localhost:3000 | React app page |
| User Service | http://localhost:5001 | `{"message": "Hello from User Service"}` |
| Team Service | http://localhost:5002 | `{"message": "Hello from Team Service"}` |
| Task Service | http://localhost:5003 | `{"message": "Hello from Task Service"}` |
| User Health | http://localhost:5001/health | `{"status": "ok", ...}` |
| Via Gateway | http://localhost/api/users/health | `{"status": "ok", ...}` |

## Common Commands

### Start in Background

```bash
docker-compose up -d
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f user-service
```

### Stop Services

```bash
docker-compose down
```

### Stop and Remove Volumes (fresh start)

```bash
docker-compose down -v
```

### Rebuild After Dockerfile Changes

```bash
docker-compose up --build
```

## Hot Reloading

Code changes are automatically detected:

- **Flask services**: Changes to Python files trigger automatic reload
- **React frontend**: Changes trigger Hot Module Replacement (HMR)

No restart needed for source code changes.

## Troubleshooting

### Port Already in Use

```bash
# Find what's using the port (Windows PowerShell)
netstat -ano | findstr :5001

# Find what's using the port (Linux/macOS)
lsof -i :5001
```

Stop the conflicting process or change ports in `docker-compose.yml`.

### Database Connection Failed

Check if database containers are healthy:

```bash
docker-compose ps
```

Wait for `healthy` status or check logs:

```bash
docker-compose logs postgres
docker-compose logs mongodb
```

### Line Ending Issues (Windows)

If shell scripts fail with "bad interpreter", ensure LF line endings:

```bash
git config core.autocrlf false
git rm --cached -r .
git reset --hard
```

### Container Startup Order

If services fail because databases aren't ready, stop and restart:

```bash
docker-compose down
docker-compose up
```

The `depends_on` with `service_healthy` condition should handle this automatically.

## Next Steps

After verifying the infrastructure works:

1. Run `/speckit.tasks` to generate implementation tasks
2. Proceed to Phase 1 (User Service) specification
