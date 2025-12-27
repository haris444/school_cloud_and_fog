"""
Migration script to set priority=MEDIUM for existing tasks without a priority field.

Run this script inside the task-service container:
    docker exec -it task-service python migrations/set_default_priority.py

Or run directly if you have access to the MongoDB:
    python migrations/set_default_priority.py
"""
import os
import sys

# Add the app directory to the path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from pymongo import MongoClient


def migrate():
    """Set priority=MEDIUM for all tasks that don't have a priority field."""
    mongo_uri = os.environ.get('MONGO_URI', 'mongodb://mongodb:27017/pms')
    client = MongoClient(mongo_uri)

    # Parse database name from URI
    db_name = mongo_uri.rsplit('/', 1)[-1]
    db = client[db_name]

    tasks = db.tasks

    # Find tasks without priority field or with null/empty priority
    query = {
        '$or': [
            {'priority': {'$exists': False}},
            {'priority': None},
            {'priority': ''}
        ]
    }

    # Count tasks to update
    count = tasks.count_documents(query)
    print(f"Found {count} tasks without priority field")

    if count == 0:
        print("No tasks need migration")
        return

    # Update all matching tasks to set priority=MEDIUM
    result = tasks.update_many(query, {'$set': {'priority': 'MEDIUM'}})

    print(f"Updated {result.modified_count} tasks with priority=MEDIUM")

    client.close()


if __name__ == '__main__':
    migrate()
