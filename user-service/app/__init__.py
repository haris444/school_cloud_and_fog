import os
from flask import Flask, jsonify, request

from .db import get_db_connection, init_db
from .auth import init_jwt, create_user_token, get_current_user, jwt_required_custom, admin_required
from .seed import seed_admin
from .models import (
    create_user, get_user_by_id, get_user_by_username, get_user_by_email,
    get_all_users, update_user_active_status, update_user_admin_status,
    delete_user, count_admins, verify_password, is_valid_email, is_valid_username,
    get_user_team_roles, get_users_by_team, add_team_role, update_team_role,
    remove_team_role, remove_all_team_roles
)

app = Flask(__name__)

# Initialize JWT
init_jwt(app)

# Initialize database and seed admin on first request
_initialized = False


@app.before_request
def initialize():
    global _initialized
    if not _initialized:
        init_db()
        seed_admin()
        _initialized = True


# Health endpoint
@app.route('/health')
def health():
    db_status = "disconnected"
    db_error = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute('SELECT 1')
        cur.close()
        conn.close()
        db_status = "connected"
    except Exception as e:
        db_error = str(e)

    status = "ok" if db_status == "connected" else "error"
    response = {"status": status, "service": "user-service", "database": db_status}
    if db_error:
        response["error"] = db_error
    return jsonify(response), 200 if status == "ok" else 503


# US1: User Registration and Login

@app.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    # Validate required fields
    required = ['username', 'email', 'password', 'first_name', 'last_name']
    for field in required:
        if not data.get(field):
            return jsonify({'error': f'{field} is required'}), 400

    username = data['username'].strip()
    email = data['email'].strip().lower()
    password = data['password']
    first_name = data['first_name'].strip()
    last_name = data['last_name'].strip()

    # Validate username format
    if not is_valid_username(username):
        return jsonify({'error': 'Username must be 3-50 characters, alphanumeric and underscores only'}), 400

    # Validate email format
    if not is_valid_email(email):
        return jsonify({'error': 'Invalid email format'}), 400

    # Validate password length
    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400

    # Check username uniqueness
    if get_user_by_username(username):
        return jsonify({'error': 'Username already exists'}), 409

    # Check email uniqueness
    if get_user_by_email(email):
        return jsonify({'error': 'Email already exists'}), 409

    # Create user (inactive by default, pending admin approval)
    user = create_user(username, email, password, first_name, last_name)
    return jsonify(user), 201


@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    username = data.get('username', '').strip()
    password = data.get('password', '')

    if not username or not password:
        return jsonify({'error': 'Username and password required'}), 400

    # Try to find user by username or email
    user = get_user_by_username(username)
    if not user:
        user = get_user_by_email(username.lower())

    if not user or not verify_password(user, password):
        return jsonify({'error': 'Invalid credentials'}), 401

    # Check if user is active
    if not user['is_active']:
        return jsonify({'error': 'Account is pending approval'}), 401

    # Create token
    token = create_user_token(user)

    # Return token and user info (without password)
    user_response = {k: v for k, v in user.items() if k != 'password'}
    return jsonify({'access_token': token, 'user': user_response}), 200


# US2: Admin User Approval Workflow

@app.route('/', methods=['GET'])
@admin_required
def list_users():
    users = get_all_users()
    return jsonify(users), 200


@app.route('/<int:user_id>/activate', methods=['PUT'])
@admin_required
def activate_user(user_id):
    user = get_user_by_id(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    updated = update_user_active_status(user_id, True)
    return jsonify(updated), 200


@app.route('/<int:user_id>/deactivate', methods=['PUT'])
@admin_required
def deactivate_user(user_id):
    current_user = get_current_user()

    # Prevent self-deactivation
    if current_user['id'] == user_id:
        return jsonify({'error': 'Cannot deactivate yourself'}), 400

    user = get_user_by_id(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    updated = update_user_active_status(user_id, False)
    return jsonify(updated), 200


@app.route('/<int:user_id>/admin', methods=['PUT'])
@admin_required
def toggle_admin(user_id):
    user = get_user_by_id(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    new_admin_status = not user['is_admin']

    # Prevent removing last admin
    if user['is_admin'] and not new_admin_status:
        if count_admins() <= 1:
            return jsonify({'error': 'Cannot remove the last admin'}), 400

    updated = update_user_admin_status(user_id, new_admin_status)
    return jsonify(updated), 200


# US3: User Profile Management

@app.route('/me', methods=['GET'])
@jwt_required_custom
def get_me():
    user = get_current_user()
    if not user:
        return jsonify({'error': 'User not found'}), 404

    # Return user without password, include fresh team_roles from database
    user_response = {k: v for k, v in user.items() if k != 'password'}
    user_response['team_roles'] = get_user_team_roles(user['id'])
    return jsonify(user_response), 200


@app.route('/<int:user_id>/teams', methods=['GET'])
@jwt_required_custom
def get_user_teams(user_id):
    user = get_user_by_id(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    team_roles = get_user_team_roles(user_id)
    return jsonify(team_roles), 200


# US4: Admin User Management

@app.route('/<int:user_id>', methods=['GET'])
@jwt_required_custom
def get_user(user_id):
    current_user = get_current_user()

    # Allow if admin or viewing own profile
    if not current_user['is_admin'] and current_user['id'] != user_id:
        # Check if current user is a team leader in any team with the target user
        current_roles = get_user_team_roles(current_user['id'])
        target_roles = get_user_team_roles(user_id)

        is_leader_of_user = False
        for cr in current_roles:
            if cr['role'] == 'LEADER':
                for tr in target_roles:
                    if cr['team_id'] == tr['team_id']:
                        is_leader_of_user = True
                        break
            if is_leader_of_user:
                break

        if not is_leader_of_user:
            return jsonify({'error': 'Access denied'}), 403

    user = get_user_by_id(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    # Return user without password
    user_response = {k: v for k, v in user.items() if k != 'password'}
    return jsonify(user_response), 200


@app.route('/<int:user_id>', methods=['DELETE'])
@admin_required
def delete_user_endpoint(user_id):
    user = get_user_by_id(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    current_user = get_current_user()

    # Prevent self-deletion
    if current_user['id'] == user_id:
        return jsonify({'error': 'Cannot delete yourself'}), 400

    delete_user(user_id)
    return jsonify({'message': 'User deleted successfully'}), 200


@app.route('/team/<team_id>', methods=['GET'])
@jwt_required_custom
def get_team_users(team_id):
    users = get_users_by_team(team_id)
    return jsonify(users), 200


# Internal endpoints for Team Service

@app.route('/internal/team-roles', methods=['POST'])
def internal_add_team_role():
    """Add a user to a team with a role. Called by Team Service."""
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    user_id = data.get('user_id')
    team_id = data.get('team_id')
    role = data.get('role')

    if not all([user_id, team_id, role]):
        return jsonify({'error': 'user_id, team_id, and role are required'}), 400

    if role not in ('LEADER', 'MEMBER'):
        return jsonify({'error': 'Role must be LEADER or MEMBER'}), 400

    # Check if user exists and is active
    user = get_user_by_id(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    if not user['is_active']:
        return jsonify({'error': 'User is not active'}), 400

    result = add_team_role(user_id, team_id, role)
    return jsonify(result), 201


@app.route('/internal/team-roles/<int:user_id>/<team_id>', methods=['PUT'])
def internal_update_team_role(user_id, team_id):
    """Update a user's role in a team. Called by Team Service."""
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    role = data.get('role')
    if not role:
        return jsonify({'error': 'role is required'}), 400

    if role not in ('LEADER', 'MEMBER'):
        return jsonify({'error': 'Role must be LEADER or MEMBER'}), 400

    result = update_team_role(user_id, team_id, role)
    if not result:
        return jsonify({'error': 'Team role not found'}), 404

    return jsonify(result), 200


@app.route('/internal/team-roles/<int:user_id>/<team_id>', methods=['DELETE'])
def internal_remove_team_role(user_id, team_id):
    """Remove a user from a team. Called by Team Service."""
    success = remove_team_role(user_id, team_id)
    if not success:
        return jsonify({'error': 'Team role not found'}), 404

    return jsonify({'message': 'Team role removed'}), 200


@app.route('/internal/team-roles/team/<team_id>', methods=['DELETE'])
def internal_remove_all_team_roles(team_id):
    """Remove all team roles for a team. Called by Team Service on team deletion."""
    count = remove_all_team_roles(team_id)
    return jsonify({'message': f'Removed {count} team roles'}), 200


@app.route('/internal/users/<int:user_id>', methods=['GET'])
def internal_get_user(user_id):
    """Get user details. Called by Team Service."""
    user = get_user_by_id(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    # Return user without password
    user_response = {k: v for k, v in user.items() if k != 'password'}
    return jsonify(user_response), 200
