# Data Model: Task Comments

**Feature**: 005-comment-service
**Date**: 2025-12-26

## Entities

### Comment

Represents a single comment on a task.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | ObjectId | Primary key, auto-generated | Unique identifier |
| task_id | String | Required, indexed | Reference to parent task |
| author_id | Integer | Required | User ID of comment author |
| text | String | Required, 1-2000 chars | Comment content |
| created_at | DateTime | Auto-set on create | When comment was created |

### Indexes

```
comments collection:
- _id (default)
- task_id (for listing comments by task)
- author_id (for finding user's comments)
- created_at (for chronological sorting)
```

### Relationships

```
Comment
  └── belongs_to Task (via task_id)
  └── authored_by User (via author_id, cross-service reference)
```

## MongoEngine Model

```python
class Comment(Document):
    task_id = StringField(required=True)
    author_id = IntField(required=True)
    text = StringField(required=True, min_length=1, max_length=2000)
    created_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'comments',
        'indexes': ['task_id', 'author_id', 'created_at'],
        'ordering': ['created_at']  # Oldest first
    }

    def to_dict(self):
        return {
            'id': str(self.id),
            'task_id': self.task_id,
            'author_id': self.author_id,
            'text': self.text,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
```

## Validation Rules

1. **text**: Must be non-empty string, 1-2000 characters
2. **task_id**: Must reference an existing task (validated at endpoint level)
3. **author_id**: Set automatically from JWT token, cannot be modified

## Cascade Operations

When a **Task is deleted**:
- All Comments with matching task_id are deleted
- Implemented via: `Comment.objects(task_id=task_id).delete()`

When a **User is deactivated**:
- Comments remain with original author_id preserved
- Author name resolved at display time via User Service (if needed)
