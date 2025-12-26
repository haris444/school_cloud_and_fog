# Research: Docker Infrastructure Skeleton

**Feature**: 001-docker-infrastructure
**Date**: 2025-12-26

## Research Summary

This document consolidates technical decisions for the Docker infrastructure setup. No clarifications were needed as all technology choices are defined in the constitution.

## Docker Base Images

### Decision: Python 3.11-slim for Flask services

**Rationale**: Slim images reduce build time and container size while providing all necessary Python functionality. Python 3.11 offers improved performance and is well-supported.

**Alternatives Considered**:
- `python:3.11-alpine`: Smaller but has compatibility issues with some Python packages (especially those with C extensions)
- `python:3.11`: Full image is 900MB+, unnecessary for Flask apps

### Decision: node:20-alpine for React frontend

**Rationale**: Alpine is appropriate for Node.js as npm packages rarely have Linux-specific issues. Node 20 LTS provides long-term support through April 2026.

**Alternatives Considered**:
- `node:20-slim`: Larger than alpine with minimal benefit
- `node:18`: Older LTS, ends April 2025

### Decision: Official postgres:15 and mongo:7 images

**Rationale**: Official images are well-maintained and provide easy configuration through environment variables. Version 15 for PostgreSQL and 7 for MongoDB are current stable releases.

### Decision: nginx:alpine for gateway

**Rationale**: Minimal footprint, nginx is the most common reverse proxy for microservices. Alpine variant is sufficient for configuration-only usage.

## Flask Development Server

### Decision: Use Flask's built-in development server with debug mode

**Rationale**: For Phase 0, the built-in server with `FLASK_DEBUG=1` provides:
- Automatic reloading on code changes
- Detailed error pages
- No additional dependencies

**Alternatives Considered**:
- gunicorn with --reload: More production-like but adds complexity for development
- uwsgi: Overkill for development environment

**Note**: Production deployment (Phase 5) will switch to gunicorn.

## Vite Development Server

### Decision: Vite dev server with HMR (Hot Module Replacement)

**Rationale**: Vite provides instant hot reloading for React components. Default configuration works well for development.

**Configuration Needed**:
- `host: true` in vite.config.js to expose outside container
- CORS handling for API requests (proxied through Nginx)

## Docker Compose Configuration

### Decision: Use depends_on with service_healthy condition

**Rationale**: Ensures databases are ready before backend services start. Docker Compose v2 supports health checks natively.

**Health Check Strategy**:
- PostgreSQL: `pg_isready` command
- MongoDB: `mongosh --eval "db.adminCommand('ping')"`
- Flask services: HTTP check on `/health` endpoint

### Decision: Named volumes for database persistence

**Rationale**: Named volumes are managed by Docker and persist across container restarts. Easier to backup than bind mounts.

**Volumes**:
- `postgres_data`: PostgreSQL data directory
- `mongo_data`: MongoDB data directory

### Decision: Bind mounts for source code (hot reloading)

**Rationale**: Changes in local files are immediately visible in containers. Required for development workflow per spec.

**Mounts**:
- `./user-service:/app` for User Service
- `./team-service:/app` for Team Service
- `./task-service:/app` for Task Service
- `./frontend:/app` for Frontend

## Nginx Reverse Proxy

### Decision: Path-based routing for API endpoints

**Rationale**: Simple and matches the API structure defined in SPECIFICATIONS.md.

**Routing Rules**:
- `/api/users/*` → user-service:5000
- `/api/teams/*` → team-service:5000
- `/api/projects/*` → team-service:5000
- `/api/tasks/*` → task-service:5000
- `/*` → frontend:3000 (default)

## Environment Variables

### Decision: Single .env file at repository root

**Rationale**: Simplifies configuration management. Docker Compose automatically loads `.env` from the same directory.

**Required Variables**:
```
JWT_SECRET_KEY=<random-string>
POSTGRES_USER=pms_user
POSTGRES_PASSWORD=pms_password
POSTGRES_DB=pms_users
MONGO_URI=mongodb://mongodb:27017
MONGO_DB=pms_data
```

## Line Ending Handling

### Decision: Configure Git with .gitattributes for LF endings

**Rationale**: Windows uses CRLF by default which breaks shell scripts in containers. Force LF for all text files.

**Implementation**:
```
* text=auto eol=lf
*.sh text eol=lf
*.py text eol=lf
*.js text eol=lf
*.jsx text eol=lf
```

## Port Allocation

### Decision: Use constitution-defined ports

| Service | Internal | External |
|---------|----------|----------|
| Nginx | 80 | 80 |
| Frontend | 3000 | 3000 |
| User Service | 5000 | 5001 |
| Team Service | 5000 | 5002 |
| Task Service | 5000 | 5003 |
| PostgreSQL | 5432 | 5432 |
| MongoDB | 27017 | 27017 |

**Rationale**: Matches SPECIFICATIONS.md exactly. External ports allow direct access for debugging.
