from datetime import datetime, date
from mongoengine import Document, StringField, IntField, DateTimeField, DateField


class Project(Document):
    """Project document for MongoDB."""
    STATUS_CHOICES = ('ACTIVE', 'COMPLETED', 'ARCHIVED')

    name = StringField(required=True, max_length=100)
    description = StringField(max_length=500)
    team_id = StringField(required=False)  # ObjectId as string, null = orphaned
    status = StringField(default='ACTIVE', choices=STATUS_CHOICES)
    created_at = DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'projects',
        'indexes': ['team_id']
    }

    def to_dict(self):
        return {
            'id': str(self.id),
            'name': self.name,
            'description': self.description,
            'team_id': self.team_id,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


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

    # Time tracking fields
    assigned_at = DateTimeField()    # When task was assigned to current assignee
    started_at = DateTimeField()     # When status changed to IN_PROGRESS
    completed_at = DateTimeField()   # When status changed to DONE

    meta = {
        'collection': 'tasks',
        'indexes': [
            'project_id',
            'assignee_id',
            ('assignee_id', 'status'),
            'due_date',
            'priority',
            ('project_id', 'priority'),
            ('status', 'completed_at')  # For metrics queries
        ]
    }

    def to_dict(self):
        """Convert task to dictionary for JSON response."""
        today = date.today()
        is_overdue = False
        if self.due_date and self.due_date < today and self.status != 'DONE':
            is_overdue = True

        # Calculate cycle time and active time in hours
        cycle_time_hours = None
        active_time_hours = None

        if self.completed_at and self.assigned_at:
            delta = self.completed_at - self.assigned_at
            cycle_time_hours = round(delta.total_seconds() / 3600, 2)

        if self.completed_at and self.started_at:
            delta = self.completed_at - self.started_at
            active_time_hours = round(delta.total_seconds() / 3600, 2)
        elif self.completed_at and not self.started_at:
            # Task skipped IN_PROGRESS, active time is 0
            active_time_hours = 0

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
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'assigned_at': self.assigned_at.isoformat() if self.assigned_at else None,
            'started_at': self.started_at.isoformat() if self.started_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'cycle_time_hours': cycle_time_hours,
            'active_time_hours': active_time_hours
        }

    def save(self, *args, **kwargs):
        """Override save to update updated_at timestamp."""
        self.updated_at = datetime.utcnow()
        return super().save(*args, **kwargs)
