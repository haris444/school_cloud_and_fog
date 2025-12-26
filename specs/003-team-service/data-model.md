# Data Model: Team Service

**Feature**: Team Service (003-team-service)
**Database**: MongoDB with MongoEngine ODM
**Date**: 2025-12-26

## Entity Relationship

```
Team (MongoDB)
 │
 ├── has many → Project (MongoDB)
 │
 └── has many → TeamRole (PostgreSQL - User Service)
                    │
                    └── belongs to → User (PostgreSQL - User Service)
```

## Entities

### Team

**Collection**: `teams`

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| _id | ObjectId | Primary Key, Auto-generated | Unique team identifier |
| name | String | Required, Unique, 1-100 chars | Team display name |
| description | String | Optional, max 500 chars | Team description |
| created_at | ISODate | Required, Auto-set | Creation timestamp |

**Indexes**:
- `name`: Unique index

**Validation Rules**:
- Name must be non-empty and unique across all teams
- Name max length: 100 characters
- Description max length: 500 characters

### Project

**Collection**: `projects`

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| _id | ObjectId | Primary Key, Auto-generated | Unique project identifier |
| name | String | Required, 1-100 chars | Project display name |
| description | String | Optional, max 500 chars | Project description |
| team | ReferenceField | Required, FK to Team | Parent team reference (stored as ObjectId) |
| status | String | Required, Enum | Project status |
| created_at | ISODate | Required, Auto-set | Creation timestamp |

**Status Values**:
- `ACTIVE` - Project is active and accepting tasks (default)
- `COMPLETED` - Project work is finished
- `ARCHIVED` - Project is archived/hidden from active views

**Indexes**:
- `team_id`: For efficient lookup of projects by team

**Validation Rules**:
- Name must be non-empty
- Name max length: 100 characters
- Description max length: 500 characters
- Status must be one of: ACTIVE, COMPLETED, ARCHIVED
- team_id must reference existing team

### TeamRole (Reference - Stored in User Service)

This entity is managed by User Service but referenced by Team Service.

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | Primary key |
| user_id | Integer | FK to User |
| team_id | String | MongoDB Team ObjectId as string |
| role | Enum | LEADER or MEMBER |

**Role Values**:
- `LEADER` - Can manage team members, create/edit/delete projects and tasks
- `MEMBER` - Can view team, view projects, work on assigned tasks

## State Transitions

### Project Status

```
                    ┌─────────────┐
                    │   ACTIVE    │ ← Default on creation
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
       ┌──────────┐  ┌──────────┐  ┌──────────┐
       │ COMPLETED│  │ ARCHIVED │  │ (delete) │
       └──────────┘  └──────────┘  └──────────┘
              │            │
              └─────┬──────┘
                    ▼
              ┌──────────┐
              │  ACTIVE  │ (can reactivate)
              └──────────┘
```

**Transitions**:
- ACTIVE → COMPLETED: Leader marks project as done
- ACTIVE → ARCHIVED: Leader archives project
- COMPLETED → ACTIVE: Leader reactivates project
- COMPLETED → ARCHIVED: Leader archives completed project
- ARCHIVED → ACTIVE: Leader unarchives project
- Any status → DELETE: Leader or Admin deletes project

## Cascade Behaviors

### Team Deletion
When a team is deleted:
1. All projects in the team are deleted from MongoDB
2. All TeamRole entries for this team are deleted from User Service (via API call)
3. Tasks referencing deleted projects become orphaned (handled by Task Service)

### Project Deletion
When a project is deleted:
1. Project document removed from MongoDB
2. Tasks referencing this project become orphaned (handled by Task Service)

## Cross-Service References

| From | To | Field | Purpose |
|------|-----|-------|---------|
| Project | Team | team (ReferenceField/ObjectId) | Project belongs to team |
| TeamRole (User Service) | Team | team_id (String) | User membership in team |
| Task (Task Service) | Project | project_id (ObjectId) | Task belongs to project |

## Sample Documents

### Team
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Engineering Team",
  "description": "Core product development team",
  "created_at": "2025-12-26T10:00:00Z"
}
```

### Project
```json
{
  "_id": "507f1f77bcf86cd799439022",
  "name": "Q1 Feature Development",
  "description": "New features for Q1 release",
  "team": "507f1f77bcf86cd799439011",
  "status": "ACTIVE",
  "created_at": "2025-12-26T10:30:00Z"
}
```

**Note**: MongoEngine stores `team` as the ObjectId of the referenced Team document.
