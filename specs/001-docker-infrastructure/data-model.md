# Data Model: Docker Infrastructure Skeleton

**Feature**: 001-docker-infrastructure
**Date**: 2025-12-26

## Overview

Phase 0 (Docker Infrastructure) does not define application data models. This document describes the infrastructure entities and their configuration.

## Infrastructure Entities

### Container

Represents a Docker container in the stack.

| Attribute | Type | Description |
|-----------|------|-------------|
| name | string | Unique container name (e.g., "user-service") |
| image | string | Docker image reference |
| internal_port | integer | Port exposed inside container |
| external_port | integer | Port mapped to host |
| depends_on | array | List of container names this depends on |
| volumes | array | Mount configurations |
| environment | object | Environment variable mappings |

### Volume

Represents a Docker volume for data persistence.

| Attribute | Type | Description |
|-----------|------|-------------|
| name | string | Volume name (e.g., "postgres_data") |
| driver | string | Volume driver (default: "local") |
| mount_path | string | Path inside container |

### Network

Represents a Docker network for inter-container communication.

| Attribute | Type | Description |
|-----------|------|-------------|
| name | string | Network name (default: "pms-network") |
| driver | string | Network driver (default: "bridge") |

## Container Definitions

### Backend Services

All backend services share common configuration:

```yaml
Base Configuration:
  image: python:3.11-slim
  internal_port: 5000
  working_dir: /app
  command: flask run --host=0.0.0.0
  environment:
    - FLASK_APP=app
    - FLASK_DEBUG=1
  volumes:
    - ./<service-dir>:/app
```

| Service | External Port | Database Dependency |
|---------|---------------|---------------------|
| user-service | 5001 | postgres |
| team-service | 5002 | mongodb |
| task-service | 5003 | mongodb |

### Database Services

| Service | Image | External Port | Volume |
|---------|-------|---------------|--------|
| postgres | postgres:15 | 5432 | postgres_data:/var/lib/postgresql/data |
| mongodb | mongo:7 | 27017 | mongo_data:/data/db |

### Frontend Service

```yaml
frontend:
  image: node:20-alpine
  internal_port: 3000
  external_port: 3000
  working_dir: /app
  command: npm run dev
  volumes:
    - ./frontend:/app
    - /app/node_modules  # Anonymous volume for node_modules
```

### Gateway Service

```yaml
nginx:
  image: nginx:alpine
  external_port: 80
  volumes:
    - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
  depends_on:
    - user-service
    - team-service
    - task-service
    - frontend
```

## State Transitions

Not applicable for infrastructure phase. Containers have standard Docker lifecycle states (created, running, paused, stopped, dead).

## Relationships

```
nginx (gateway)
├── depends_on: user-service
├── depends_on: team-service
├── depends_on: task-service
└── depends_on: frontend

user-service
└── depends_on: postgres

team-service
└── depends_on: mongodb

task-service
└── depends_on: mongodb

frontend
└── no dependencies
```

## Future Data Models

The following data models will be defined in subsequent phases:

- **Phase 1**: User, TeamRole (PostgreSQL)
- **Phase 2**: Team, Project (MongoDB)
- **Phase 3**: Task, Comment, Attachment (MongoDB)

These models are documented in SPECIFICATIONS.md and will be implemented in their respective phases.
