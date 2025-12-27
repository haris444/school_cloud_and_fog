from datetime import datetime
from mongoengine import Document, StringField, DateTimeField


class Team(Document):
    """Team document for MongoDB."""
    name = StringField(required=True, unique=True, max_length=100)
    description = StringField(max_length=500)
    created_at = DateTimeField(default=datetime.utcnow)

    meta = {'collection': 'teams'}

    def to_dict(self):
        return {
            'id': str(self.id),
            'name': self.name,
            'description': self.description,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

    @classmethod
    def name_exists(cls, name, exclude_id=None):
        """Check if team name already exists."""
        query = cls.objects(name=name)
        if exclude_id:
            query = query.filter(id__ne=exclude_id)
        return query.first() is not None
