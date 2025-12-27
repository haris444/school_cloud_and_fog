import os
import requests


def get_team_service_url():
    """Get Team Service URL from environment."""
    return os.environ.get('TEAM_SERVICE_URL', 'http://team-service:5000')


def get_team(team_id, token=None):
    """Get team details from Team Service."""
    url = f"{get_team_service_url()}/internal/teams/{team_id}"
    try:
        headers = {}
        if token:
            headers['Authorization'] = f'Bearer {token}'
        response = requests.get(url, headers=headers, timeout=5)
        if response.status_code == 200:
            return response.json()
        return None
    except requests.RequestException:
        return None


def get_team_members(team_id, token=None):
    """Get team members directly from Team Service."""
    url = f"{get_team_service_url()}/internal/teams/{team_id}/members"
    try:
        headers = {}
        if token:
            headers['Authorization'] = f'Bearer {token}'
        response = requests.get(url, headers=headers, timeout=5)
        if response.status_code == 200:
            return response.json()
        return []
    except requests.RequestException:
        return []


def is_user_team_member_by_team(team_id, user_id, token=None):
    """Check if a user is a member of a team (direct team lookup)."""
    if not team_id:
        return False
    members = get_team_members(team_id, token)
    # Convert user_id to int for comparison (may come as string from frontend)
    try:
        user_id_int = int(user_id)
    except (ValueError, TypeError):
        return False
    for member in members:
        if member.get('user_id') == user_id_int or member.get('id') == user_id_int:
            return True
    return False


def get_user_role_for_team(team_id, user_id, token=None):
    """Get user's role in a team (direct team lookup)."""
    if not team_id:
        return None
    members = get_team_members(team_id, token)
    # Convert user_id to int for comparison
    try:
        user_id_int = int(user_id)
    except (ValueError, TypeError):
        return None
    for member in members:
        if member.get('user_id') == user_id_int or member.get('id') == user_id_int:
            return member.get('role')
    return None
