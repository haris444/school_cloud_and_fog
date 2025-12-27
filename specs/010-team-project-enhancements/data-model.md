# Data Model: Team & Project Management Enhancements

**Feature**: 010-team-project-enhancements
**Date**: 2025-12-27

## Overview

This feature makes minimal data model changes. The primary change is allowing `Project.team` to be null (orphaned projects).

---

## Entity Changes

### Project (MongoDB - team-service)

**Current Schema**:
```python
class Project(Document):
    name = StringField(required=True, max_length=100)
    description = StringField(max_length=500)
    status = StringField(default='ACTIVE', choices=('ACTIVE', 'COMPLETED', 'ARCHIVED'))
    team = ReferenceField(Team, required=True)  # Currently required
    created_at = DateTimeField(default=datetime.utcnow)
```

**Updated Schema**:
```python
class Project(Document):
    name = StringField(required=True, max_length=100)
    description = StringField(max_length=500)
    status = StringField(default='ACTIVE', choices=('ACTIVE', 'COMPLETED', 'ARCHIVED'))
    team = ReferenceField(Team, required=False)  # NOW OPTIONAL - null means orphaned
    created_at = DateTimeField(default=datetime.utcnow)
```

**Change**: `team` field becomes optional (required=False)

**Impact**: Projects can exist without a team reference when their team is deleted.

---

### Team (MongoDB - team-service)

**No Schema Changes**

Teams can now be created without initial members. This is a behavioral change, not a schema change. The `POST /` endpoint validation is updated to make `leader_id` optional.

---

### TeamRole (PostgreSQL - user-service)

**No Schema Changes**

```python
class TeamRole(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    team_id = db.Column(db.String(24))  # MongoDB ObjectId as string
    role = db.Column(db.Enum('LEADER', 'MEMBER'))
```

**Behavioral Change**: When a team is deleted, all TeamRole entries for that team_id are bulk deleted.

---

### Task (MongoDB - task-service)

**No Schema Changes**

Tasks retain their `project_id` even when the project becomes orphaned. The `assignee_id` is set to null when a user is removed from a team (existing functionality).

---

## State Transitions

### Project States

```
         ┌─────────────────┐
         │  Team-Assigned  │
         │  (team != null) │
         └────────┬────────┘
                  │
         Team Deleted
                  │
                  ▼
         ┌─────────────────┐
         │    Orphaned     │
         │  (team == null) │
         └─────────────────┘
```

### Team Member States

```
         ┌─────────────────┐
         │     MEMBER      │
         └────────┬────────┘
                  │
         Make Leader
                  │
                  ▼
         ┌─────────────────┐
         │     LEADER      │
         └─────────────────┘
```

---

## Queries

### Find Orphaned Projects
```python
# MongoDB/MongoEngine
orphaned = Project.objects(team=None)
```

### Find Projects for User's Teams
```python
# Get team IDs from user's JWT team_roles
team_ids = [role['team_id'] for role in user['team_roles']]
# Query projects
projects = Project.objects(team__in=team_ids)
```

### Check Last Leader
```sql
-- PostgreSQL
SELECT COUNT(*) FROM team_role
WHERE team_id = :team_id AND role = 'LEADER';
```

### Delete Team Roles on Team Deletion
```sql
-- PostgreSQL
DELETE FROM team_role WHERE team_id = :team_id;
```

---

## Validation Rules

| Entity | Field | Rule |
|--------|-------|------|
| Project | team | Optional; null indicates orphaned |
| TeamRole | role | Must be 'LEADER' or 'MEMBER' |
| Team | members | Can be empty (no required leader) |

---

## Migration

**No database migration required.**

The only change is making `Project.team` optional in MongoEngine, which is backward compatible. Existing projects with team references continue to work unchanged.
