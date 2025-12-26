import os
from functools import wraps
from flask import jsonify, request
import jwt


def get_jwt_secret():
    """Get JWT secret key from environment."""
    return os.environ.get('JWT_SECRET_KEY', 'dev-secret-key')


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


def get_auth_token():
    """Get raw token from Authorization header."""
    auth_header = request.headers.get('Authorization', '')
    if auth_header.startswith('Bearer '):
        return auth_header[7:]
    return None


def get_user_role_in_team(team_id):
    """Get the current user's role in a specific team."""
    user = get_current_user()
    if not user:
        return None

    team_id_str = str(team_id)
    for role in user.get('team_roles', []):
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
