import os
from mongoengine import connect, disconnect
from pymongo import MongoClient

_client = None


def init_db(app):
    """Initialize MongoEngine connection."""
    global _client
    mongo_uri = os.environ.get('MONGO_URI', 'mongodb://mongodb:27017')
    mongo_db = os.environ.get('MONGO_DB', 'pms')

    # Connect mongoengine
    connect(db=mongo_db, host=mongo_uri)

    # Store pymongo client for health checks
    _client = MongoClient(mongo_uri)


def get_client():
    """Get pymongo client for health checks."""
    return _client
