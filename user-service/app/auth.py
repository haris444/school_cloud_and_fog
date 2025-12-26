import os
from functools import wraps
from flask import jsonify
from flask_jwt_extended import JWTManager, create_access_token, get_jwt_identity, verify_jwt_in_request
from datetime import timedelta

from .models import get_user_by_id, get_user_team_roles

jwt = JWTManager()


def init_jwt(app):
    """Initialize JWT with the Flask app."""
    app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY', 'dev-secret-key')
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)
    jwt.init_app(app)


def create_user_token(user):
    """Create a JWT token for a user with custom claims."""
    team_roles = get_user_team_roles(user['id'])
    additional_claims = {
        'username': user['username'],
        'is_admin': user['is_admin'],
        'is_active': user['is_active'],
        'team_roles': team_roles
    }
    return create_access_token(identity=str(user['id']), additional_claims=additional_claims)


def get_current_user():
    """Get the current user from JWT token."""
    user_id = get_jwt_identity()
    return get_user_by_id(int(user_id))


def jwt_required_custom(fn):
    """Custom JWT required decorator that returns user-friendly errors."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        try:
            verify_jwt_in_request()
        except Exception:
            return jsonify({'error': 'Missing or invalid token'}), 401
        return fn(*args, **kwargs)
    return wrapper


def admin_required(fn):
    """Decorator to require admin privileges."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        try:
            verify_jwt_in_request()
        except Exception:
            return jsonify({'error': 'Missing or invalid token'}), 401

        user = get_current_user()
        if not user:
            return jsonify({'error': 'User not found'}), 401
        if not user['is_admin']:
            return jsonify({'error': 'Admin access required'}), 403

        return fn(*args, **kwargs)
    return wrapper
