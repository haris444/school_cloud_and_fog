import os
from functools import wraps
from flask import jsonify, request
import jwt
import requests


def get_jwt_secret():
    """Get JWT secret key from environment."""
    return os.environ.get('JWT_SECRET_KEY', 'dev-secret-key')


def get_user_service_url():
    """Get User Service URL from environment."""
    return os.environ.get('USER_SERVICE_URL', 'http://user-service:5000')


def decode_token():
    """Decode JWT token from Authorization header."""
    auth_header = request.headers.get('Authorization', '')
    if not auth_header.startswith('Bearer '):
        return None

    token = auth_header[7:]
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=['HS256'])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None


def get_current_user():
    """Get current user info from JWT token."""
    payload = decode_token()
    if not payload:
        return None

    return {
        'id': int(payload.get('sub', 0)),
        'username': payload.get('username'),
        'is_admin': payload.get('is_admin', False),
        'is_active': payload.get('is_active', False),
        'team_roles': payload.get('team_roles', [])
    }


def get_fresh_team_roles(user_id):
    """Get fresh team roles from User Service."""
    token = request.headers.get('Authorization', '')[7:]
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


def get_user_role_in_team(team_id):
    """Get the current user's role in a specific team (from fresh data)."""
    user = get_current_user()
    if not user:
        return None

    # Fetch fresh team roles from User Service
    fresh_roles = get_fresh_team_roles(user['id'])

    team_id_str = str(team_id)
    for role in fresh_roles:
        if role.get('team_id') == team_id_str:
            return role.get('role')
    return None


def jwt_required(fn):
    """Decorator to require valid JWT token."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = get_current_user()
        if not user:
            return jsonify({'error': 'Missing or invalid token'}), 401
        if not user['is_active']:
            return jsonify({'error': 'Account is not active'}), 401
        return fn(*args, **kwargs)
    return wrapper


def admin_required(fn):
    """Decorator to require admin privileges."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = get_current_user()
        if not user:
            return jsonify({'error': 'Missing or invalid token'}), 401
        if not user['is_active']:
            return jsonify({'error': 'Account is not active'}), 401
        if not user['is_admin']:
            return jsonify({'error': 'Admin access required'}), 403
        return fn(*args, **kwargs)
    return wrapper


def leader_required(team_id_param='team_id'):
    """Decorator factory to require team leader privileges.

    Args:
        team_id_param: Name of the URL parameter containing team_id
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            user = get_current_user()
            if not user:
                return jsonify({'error': 'Missing or invalid token'}), 401
            if not user['is_active']:
                return jsonify({'error': 'Account is not active'}), 401

            # Admins have full access
            if user['is_admin']:
                return fn(*args, **kwargs)

            # Get team_id from kwargs
            team_id = kwargs.get(team_id_param)
            if not team_id:
                return jsonify({'error': 'Team ID required'}), 400

            role = get_user_role_in_team(team_id)
            if role != 'LEADER':
                return jsonify({'error': 'Team leader access required'}), 403

            return fn(*args, **kwargs)
        return wrapper
    return decorator


def member_required(team_id_param='team_id'):
    """Decorator factory to require team membership.

    Args:
        team_id_param: Name of the URL parameter containing team_id
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            user = get_current_user()
            if not user:
                return jsonify({'error': 'Missing or invalid token'}), 401
            if not user['is_active']:
                return jsonify({'error': 'Account is not active'}), 401

            # Admins have full access
            if user['is_admin']:
                return fn(*args, **kwargs)

            # Get team_id from kwargs
            team_id = kwargs.get(team_id_param)
            if not team_id:
                return jsonify({'error': 'Team ID required'}), 400

            role = get_user_role_in_team(team_id)
            if role not in ('LEADER', 'MEMBER'):
                return jsonify({'error': 'Team membership required'}), 403

            return fn(*args, **kwargs)
        return wrapper
    return decorator
