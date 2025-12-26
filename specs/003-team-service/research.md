# Research: Team Service

**Feature**: Team Service (003-team-service)
**Date**: 2025-12-26

## Research Summary

No major unknowns required research. All technical decisions are defined in the project constitution and SPECIFICATIONS.md.

## Decisions

### 1. MongoDB ODM Selection

**Decision**: flask-mongoengine 1.0.0 (MongoEngine with Flask integration)
**Rationale**:
- Provides schema validation at Python level
- Cleaner query syntax than raw PyMongo dicts
- Automatic ObjectId handling and serialization
- Built-in relationship management between documents
- Flask integration handles connection lifecycle
**Alternatives Considered**:
- Raw PyMongo - Rejected: More boilerplate for document operations
- Motor (async driver) - Rejected: Flask is synchronous

### 2. Inter-Service Communication for Team Roles

**Decision**: Direct HTTP calls to User Service API
**Rationale**:
- Team roles are stored in User Service's PostgreSQL (per SPECIFICATIONS.md)
- Simple request/response pattern matches synchronous Flask
- User Service already has TeamRole CRUD operations exposed
**Alternatives Considered**:
- Message queue (RabbitMQ/Redis) - Rejected: Over-engineering for this use case
- Shared database - Rejected: Violates microservices principle (each service owns its data)

### 3. Team ID Format

**Decision**: MongoDB ObjectId (stored as string in User Service)
**Rationale**:
- Native MongoDB identifier, auto-generated
- Stored as string in PostgreSQL TeamRole.team_id column
- Already implemented in User Service
**Alternatives Considered**:
- UUID - Rejected: ObjectId is MongoDB standard, already used in SPECIFICATIONS.md

### 4. Project Status Enum

**Decision**: String values: "ACTIVE", "COMPLETED", "ARCHIVED"
**Rationale**:
- Matches SPECIFICATIONS.md definition
- Simple string comparison, no enum library needed
- Human-readable in database
**Alternatives Considered**:
- Integer codes - Rejected: Less readable, no benefit

### 5. Authorization Strategy

**Decision**: Check JWT claims for each request
**Rationale**:
- JWT already contains `is_admin` and `team_roles` claims
- No additional database queries needed for authorization
- Stateless as required by constitution
**Alternatives Considered**:
- Query User Service for roles - Rejected: Adds latency, JWT already has this data

## User Service API Requirements

The Team Service requires these endpoints from User Service for team role management:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/internal/team-roles` | POST | Add user to team with role |
| `/internal/team-roles/{userId}/{teamId}` | PUT | Update user's role in team |
| `/internal/team-roles/{userId}/{teamId}` | DELETE | Remove user from team |
| `/internal/team-roles/team/{teamId}` | DELETE | Remove all roles for a team (cascade delete) |

**Note**: These are internal endpoints (not exposed via Nginx), accessed via Docker network at `http://user-service:5000`.

## MongoEngine Documents

### Team
```python
class Team(db.Document):
    name = db.StringField(required=True, unique=True, max_length=100)
    description = db.StringField(max_length=500)
    created_at = db.DateTimeField(default=datetime.utcnow)

    meta = {'collection': 'teams'}
```

### Project
```python
class Project(db.Document):
    name = db.StringField(required=True, max_length=100)
    description = db.StringField(max_length=500)
    team = db.ReferenceField(Team, required=True)
    status = db.StringField(default='ACTIVE', choices=['ACTIVE', 'COMPLETED', 'ARCHIVED'])
    created_at = db.DateTimeField(default=datetime.utcnow)

    meta = {'collection': 'projects', 'indexes': ['team']}
```
