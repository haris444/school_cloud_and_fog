import os
import requests


def get_user_service_url():
    """Get User Service URL from environment."""
    return os.environ.get('USER_SERVICE_URL', 'http://user-service:5000')


def get_user(user_id):
    """Get user details from User Service."""
    url = f"{get_user_service_url()}/internal/users/{user_id}"
    try:
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            return response.json()
        return None
    except requests.RequestException:
        return None


def add_team_role(user_id, team_id, role):
    """Add a user to a team with a role via User Service."""
    url = f"{get_user_service_url()}/internal/team-roles"
    try:
        response = requests.post(url, json={
            'user_id': user_id,
            'team_id': team_id,
            'role': role
        }, timeout=5)
        if response.status_code == 201:
            return response.json()
        return None
    except requests.RequestException:
        return None


def update_team_role(user_id, team_id, role):
    """Update a user's role in a team via User Service."""
    url = f"{get_user_service_url()}/internal/team-roles/{user_id}/{team_id}"
    try:
        response = requests.put(url, json={'role': role}, timeout=5)
        if response.status_code == 200:
            return response.json()
        return None
    except requests.RequestException:
        return None


def remove_team_role(user_id, team_id):
    """Remove a user from a team via User Service."""
    url = f"{get_user_service_url()}/internal/team-roles/{user_id}/{team_id}"
    try:
        response = requests.delete(url, timeout=5)
        return response.status_code == 200
    except requests.RequestException:
        return False


def remove_all_team_roles(team_id):
    """Remove all team roles for a team via User Service."""
    url = f"{get_user_service_url()}/internal/team-roles/team/{team_id}"
    try:
        response = requests.delete(url, timeout=5)
        return response.status_code == 200
    except requests.RequestException:
        return False


def get_team_members(team_id, token):
    """Get all members of a team via User Service."""
    url = f"{get_user_service_url()}/team/{team_id}"
    try:
        response = requests.get(url, headers={
            'Authorization': f'Bearer {token}'
        }, timeout=5)
        if response.status_code == 200:
            return response.json()
        return []
    except requests.RequestException:
        return []


def get_user_team_roles(user_id, token):
    """Get fresh team roles for a user via User Service."""
    url = f"{get_user_service_url()}/{user_id}/teams"
    try:
        response = requests.get(url, headers={
            'Authorization': f'Bearer {token}'
        }, timeout=5)
        if response.status_code == 200:
            return response.json()
        return []
    except requests.RequestException:
        return []
