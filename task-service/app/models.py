from datetime import datetime, date
from mongoengine import Document, StringField, IntField, DateTimeField, DateField


class Comment(Document):
    """Comment document for task comments."""
    task_id = StringField(required=True)
    author_id = IntField(required=True)
    text = StringField(required=True, min_length=1, max_length=2000)
    created_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'comments',
        'indexes': ['task_id', 'author_id', 'created_at'],
        'ordering': ['created_at']
    }

    def to_dict(self):
        """Convert comment to dictionary for JSON response."""
        return {
            'id': str(self.id),
            'task_id': self.task_id,
            'author_id': self.author_id,
            'text': self.text,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Task(Document):
    """Task document for MongoDB."""
    STATUS_CHOICES = ('TODO', 'IN_PROGRESS', 'DONE')
    PRIORITY_CHOICES = ('LOW', 'MEDIUM', 'HIGH')

    title = StringField(required=True, max_length=200)
    description = StringField(max_length=2000)
    status = StringField(default='TODO', choices=STATUS_CHOICES)
    priority = StringField(default='MEDIUM', choices=PRIORITY_CHOICES)
    project_id = StringField(required=True)
    assignee_id = IntField()
    created_by = IntField()
    due_date = DateField()
    created_at = DateTimeField(default=datetime.utcnow)
    updated_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'tasks',
        'indexes': [
            'project_id',
            'assignee_id',
            ('assignee_id', 'status'),
            'due_date',
            'priority',
            ('project_id', 'priority')
        ]
    }

    def to_dict(self):
        """Convert task to dictionary for JSON response."""
        today = date.today()
        is_overdue = False
        if self.due_date and self.due_date < today and self.status != 'DONE':
            is_overdue = True

        return {
            'id': str(self.id),
            'title': self.title,
            'description': self.description,
            'status': self.status,
            'priority': self.priority,
            'project_id': self.project_id,
            'assignee_id': self.assignee_id,
            'created_by': self.created_by,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'is_overdue': is_overdue,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

    def save(self, *args, **kwargs):
        """Override save to update updated_at timestamp."""
        self.updated_at = datetime.utcnow()
        return super().save(*args, **kwargs)
