import json
from datetime import datetime
from .redis_client import get_redis_client, REDIS_CHANNEL


def publish_event(event_type, action, payload, user_id):
    """Publish an event to Redis Pub/Sub channel.

    Args:
        event_type: Type of event (team, project, member)
        action: Action performed (created, updated, deleted, added, removed)
        payload: Event data (dict)
        user_id: ID of user who triggered the event
    """
    try:
        client = get_redis_client()
        event = {
            'type': event_type,
            'action': action,
            'payload': payload,
            'user_id': user_id,
            'timestamp': datetime.utcnow().isoformat() + 'Z'
        }
        client.publish(REDIS_CHANNEL, json.dumps(event))
    except Exception as e:
        # Log error but don't fail the request
        print(f"Failed to publish event: {e}")
