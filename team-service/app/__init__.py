import os
import requests
from flask import Flask, jsonify, request

from .db import init_db, get_client
from .models import Team, Project
from .auth import (
    jwt_required, admin_required, leader_required, member_required,
    get_current_user, get_user_role_in_team
)
from . import user_client
from .events import publish_event


def get_task_service_url():
    """Get Task Service URL from environment."""
    return os.environ.get('TASK_SERVICE_URL', 'http://task-service:5000')


def delete_project_tasks(project_id):
    """Delete all tasks for a project via Task Service."""
    url = f"{get_task_service_url()}/internal/tasks/project/{project_id}"
    try:
        response = requests.delete(url, timeout=5)
        return response.status_code == 200
    except requests.RequestException:
        return False


def unassign_user_tasks(user_id, team_id):
    """Unassign all tasks from a user for a team via Task Service."""
    url = f"{get_task_service_url()}/internal/tasks/unassign/{user_id}?team_id={team_id}"
    try:
        response = requests.put(url, timeout=5)
        return response.status_code == 200
    except requests.RequestException:
        return False

app = Flask(__name__)

# Initialize MongoDB
init_db(app)


# Team endpoints

@app.route('/', methods=['GET'])
@jwt_required
def list_teams():
    """List teams - admins see all, users see only their teams."""
    user = get_current_user()
    token = request.headers.get('Authorization', '')[7:]

    if user['is_admin']:
        teams = Team.objects.all()
    else:
        # Get fresh team roles from User Service (not from JWT which may be stale)
        fresh_team_roles = user_client.get_user_team_roles(user['id'], token)
        team_ids = [role['team_id'] for role in fresh_team_roles]
        teams = Team.objects(id__in=team_ids) if team_ids else []

    result = []
    for team in teams:
        team_dict = team.to_dict()
        # Get member count from User Service
        members = user_client.get_team_members(str(team.id), token)
        team_dict['member_count'] = len(members)
        team_dict['project_count'] = Project.objects(team=team).count()
        result.append(team_dict)

    return jsonify(result), 200


@app.route('/', methods=['POST'])
@admin_required
def create_team():
    """Create a new team (admin only)."""
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    name = data.get('name', '').strip()
    description = data.get('description', '').strip() if data.get('description') else None
    leader_id = data.get('leader_id')

    # Validate required fields
    if not name:
        return jsonify({'error': 'name is required'}), 400
    if not leader_id:
        return jsonify({'error': 'leader_id is required'}), 400

    # Validate name length
    if len(name) > 100:
        return jsonify({'error': 'name must be at most 100 characters'}), 400
    if description and len(description) > 500:
        return jsonify({'error': 'description must be at most 500 characters'}), 400

    # Check name uniqueness
    if Team.name_exists(name):
        return jsonify({'error': 'Team name already exists'}), 409

    # Validate leader exists and is active via User Service
    leader = user_client.get_user(leader_id)
    if not leader:
        return jsonify({'error': 'Leader user not found'}), 404
    if not leader.get('is_active'):
        return jsonify({'error': 'Leader user is not active'}), 400

    # Create team
    team = Team(name=name, description=description)
    team.save()

    # Add leader role via User Service
    role_result = user_client.add_team_role(leader_id, str(team.id), 'LEADER')
    if not role_result:
        # Rollback team creation if role assignment fails
        team.delete()
        return jsonify({'error': 'Failed to assign leader role'}), 500

    team_dict = team.to_dict()
    team_dict['member_count'] = 1
    team_dict['project_count'] = 0

    # Publish team.created event
    user = get_current_user()
    publish_event('team', 'created', {
        'id': str(team.id),
        'name': team.name
    }, user['id'])

    return jsonify(team_dict), 201


# Member management endpoints

def get_team_members_from_user_service(team_id, token):
    """Helper to get team members from User Service."""
    auth_header = request.headers.get('Authorization', '')
    if auth_header.startswith('Bearer '):
        token = auth_header[7:]
    return user_client.get_team_members(team_id, token)


def count_leaders(team_id):
    """Count number of leaders in a team."""
    token = request.headers.get('Authorization', '')[7:]
    members = user_client.get_team_members(team_id, token)
    return sum(1 for m in members if m.get('role') == 'LEADER')


@app.route('/<team_id>/members', methods=['POST'])
@leader_required('team_id')
def add_member(team_id):
    """Add a member to a team (leader only)."""
    # Validate team exists
    team = Team.objects(id=team_id).first()
    if not team:
        return jsonify({'error': 'Team not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    user_id = data.get('user_id')
    role = data.get('role', 'MEMBER')

    if not user_id:
        return jsonify({'error': 'user_id is required'}), 400
    if role not in ('LEADER', 'MEMBER'):
        return jsonify({'error': 'role must be LEADER or MEMBER'}), 400

    # Check if user exists and is active
    user = user_client.get_user(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    if not user.get('is_active'):
        return jsonify({'error': 'User is not active'}), 400

    # Check if user is already a member
    token = request.headers.get('Authorization', '')[7:]
    members = user_client.get_team_members(team_id, token)
    if any(m.get('id') == user_id for m in members):
        return jsonify({'error': 'User is already a member of this team'}), 400

    # Add team role
    result = user_client.add_team_role(user_id, team_id, role)
    if not result:
        return jsonify({'error': 'Failed to add member'}), 500

    # Publish member.added event
    current_user = get_current_user()
    publish_event('member', 'added', {
        'team_id': team_id,
        'user_id': user_id,
        'role': role
    }, current_user['id'])

    return jsonify({
        'user_id': user_id,
        'username': user.get('username'),
        'first_name': user.get('first_name'),
        'last_name': user.get('last_name'),
        'role': role
    }), 201


@app.route('/<team_id>/members/<int:user_id>', methods=['DELETE'])
@leader_required('team_id')
def remove_member(team_id, user_id):
    """Remove a member from a team (leader only)."""
    # Validate team exists
    team = Team.objects(id=team_id).first()
    if not team:
        return jsonify({'error': 'Team not found'}), 404

    # Check if user is a member
    token = request.headers.get('Authorization', '')[7:]
    members = user_client.get_team_members(team_id, token)
    member = next((m for m in members if m.get('id') == user_id), None)
    if not member:
        return jsonify({'error': 'User is not a member of this team'}), 404

    # Check last leader protection
    if member.get('role') == 'LEADER':
        leader_count = sum(1 for m in members if m.get('role') == 'LEADER')
        if leader_count <= 1:
            return jsonify({'error': 'Cannot remove the last leader'}), 400

    # Remove team role
    if not user_client.remove_team_role(user_id, team_id):
        return jsonify({'error': 'Failed to remove member'}), 500

    # Unassign all tasks from this user for this team
    unassign_user_tasks(user_id, team_id)

    # Publish member.removed event
    current_user = get_current_user()
    publish_event('member', 'removed', {
        'team_id': team_id,
        'user_id': user_id
    }, current_user['id'])

    return jsonify({'message': 'Member removed successfully'}), 200


@app.route('/<team_id>/members/<int:user_id>/role', methods=['PUT'])
@leader_required('team_id')
def change_member_role(team_id, user_id):
    """Change a member's role (leader only)."""
    # Validate team exists
    team = Team.objects(id=team_id).first()
    if not team:
        return jsonify({'error': 'Team not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    role = data.get('role')
    if not role:
        return jsonify({'error': 'role is required'}), 400
    if role not in ('LEADER', 'MEMBER'):
        return jsonify({'error': 'role must be LEADER or MEMBER'}), 400

    # Check if user is a member
    token = request.headers.get('Authorization', '')[7:]
    members = user_client.get_team_members(team_id, token)
    member = next((m for m in members if m.get('id') == user_id), None)
    if not member:
        return jsonify({'error': 'User is not a member of this team'}), 404

    # Check last leader protection (if demoting from LEADER)
    if member.get('role') == 'LEADER' and role == 'MEMBER':
        leader_count = sum(1 for m in members if m.get('role') == 'LEADER')
        if leader_count <= 1:
            return jsonify({'error': 'Cannot demote the last leader'}), 400

    # Update team role
    result = user_client.update_team_role(user_id, team_id, role)
    if not result:
        return jsonify({'error': 'Failed to update role'}), 500

    return jsonify({
        'user_id': user_id,
        'username': member.get('username'),
        'first_name': member.get('first_name'),
        'last_name': member.get('last_name'),
        'role': role
    }), 200


# Team viewing endpoints (US3)

@app.route('/<team_id>', methods=['GET'])
@member_required('team_id')
def get_team(team_id):
    """Get team details with member list (members and admins only)."""
    team = Team.objects(id=team_id).first()
    if not team:
        return jsonify({'error': 'Team not found'}), 404

    # Get member details from User Service
    token = request.headers.get('Authorization', '')[7:]
    members = user_client.get_team_members(team_id, token)

    team_dict = team.to_dict()
    team_dict['member_count'] = len(members)
    team_dict['project_count'] = Project.objects(team=team).count()
    team_dict['members'] = members

    return jsonify(team_dict), 200


# Team update/delete endpoints (US6)

@app.route('/<team_id>', methods=['PUT'])
@leader_required('team_id')
def update_team(team_id):
    """Update team (admin or leader)."""
    team = Team.objects(id=team_id).first()
    if not team:
        return jsonify({'error': 'Team not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    name = data.get('name', '').strip() if data.get('name') else None
    description = data.get('description')

    # Validate and update name if provided
    if name:
        if len(name) > 100:
            return jsonify({'error': 'name must be at most 100 characters'}), 400
        if Team.name_exists(name, exclude_id=team.id):
            return jsonify({'error': 'Team name already exists'}), 409
        team.name = name

    # Update description if provided
    if description is not None:
        if len(description) > 500:
            return jsonify({'error': 'description must be at most 500 characters'}), 400
        team.description = description.strip() if description else None

    team.save()

    token = request.headers.get('Authorization', '')[7:]
    members = user_client.get_team_members(team_id, token)

    team_dict = team.to_dict()
    team_dict['member_count'] = len(members)
    team_dict['project_count'] = Project.objects(team=team).count()

    # Publish team.updated event
    user = get_current_user()
    publish_event('team', 'updated', {
        'id': str(team.id),
        'name': team.name
    }, user['id'])

    return jsonify(team_dict), 200


@app.route('/<team_id>', methods=['DELETE'])
@admin_required
def delete_team(team_id):
    """Delete team with cascade (admin only)."""
    team = Team.objects(id=team_id).first()
    if not team:
        return jsonify({'error': 'Team not found'}), 404

    # Store team info for event before deleting
    team_info = {
        'id': str(team.id),
        'name': team.name
    }
    user = get_current_user()

    # Delete all projects in the team
    Project.objects(team=team).delete()

    # Remove all team roles via User Service
    user_client.remove_all_team_roles(team_id)

    # Delete the team
    team.delete()

    # Publish team.deleted event
    publish_event('team', 'deleted', team_info, user['id'])

    return jsonify({'message': 'Team deleted successfully'}), 200


# Project management endpoints (US4)

@app.route('/<team_id>/projects', methods=['POST'])
@leader_required('team_id')
def create_project(team_id):
    """Create a project in a team (leader only)."""
    team = Team.objects(id=team_id).first()
    if not team:
        return jsonify({'error': 'Team not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    name = data.get('name', '').strip()
    description = data.get('description', '').strip() if data.get('description') else None

    if not name:
        return jsonify({'error': 'name is required'}), 400
    if len(name) > 100:
        return jsonify({'error': 'name must be at most 100 characters'}), 400
    if description and len(description) > 500:
        return jsonify({'error': 'description must be at most 500 characters'}), 400

    project = Project(name=name, description=description, team=team, status='ACTIVE')
    project.save()

    # Publish project.created event
    user = get_current_user()
    publish_event('project', 'created', {
        'id': str(project.id),
        'name': project.name,
        'team_id': team_id
    }, user['id'])

    project_dict = project.to_dict()
    project_dict['task_count'] = 0  # Placeholder for Task Service

    return jsonify(project_dict), 201


@app.route('/projects/<project_id>', methods=['PUT'])
@jwt_required
def update_project(project_id):
    """Update a project (leader only)."""
    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    # Check leader permission for the team
    user = get_current_user()
    team_id = str(project.team.id)

    if not user['is_admin']:
        role = get_user_role_in_team(team_id)
        if role != 'LEADER':
            return jsonify({'error': 'Team leader access required'}), 403

    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    name = data.get('name', '').strip() if data.get('name') else None
    description = data.get('description')

    if name:
        if len(name) > 100:
            return jsonify({'error': 'name must be at most 100 characters'}), 400
        project.name = name

    if description is not None:
        if len(description) > 500:
            return jsonify({'error': 'description must be at most 500 characters'}), 400
        project.description = description.strip() if description else None

    project.save()

    # Publish project updated event
    publish_event('project', 'updated', {
        'id': str(project.id),
        'name': project.name,
        'team_id': team_id
    }, user['id'])

    project_dict = project.to_dict()
    project_dict['task_count'] = 0

    return jsonify(project_dict), 200


@app.route('/projects/<project_id>/status', methods=['PUT'])
@jwt_required
def update_project_status(project_id):
    """Change project status (leader only)."""
    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    # Check leader permission for the team
    user = get_current_user()
    team_id = str(project.team.id)

    if not user['is_admin']:
        role = get_user_role_in_team(team_id)
        if role != 'LEADER':
            return jsonify({'error': 'Team leader access required'}), 403

    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    status = data.get('status')
    if not status:
        return jsonify({'error': 'status is required'}), 400
    if status not in ('ACTIVE', 'COMPLETED', 'ARCHIVED'):
        return jsonify({'error': 'status must be ACTIVE, COMPLETED, or ARCHIVED'}), 400

    project.status = status
    project.save()

    # Publish project status updated event
    publish_event('project', 'updated', {
        'id': str(project.id),
        'name': project.name,
        'status': project.status,
        'team_id': team_id
    }, user['id'])

    project_dict = project.to_dict()
    project_dict['task_count'] = 0

    return jsonify(project_dict), 200


@app.route('/projects/<project_id>', methods=['DELETE'])
@jwt_required
def delete_project(project_id):
    """Delete a project (leader only)."""
    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    # Check leader permission for the team
    user = get_current_user()
    team_id = str(project.team.id)

    if not user['is_admin']:
        role = get_user_role_in_team(team_id)
        if role != 'LEADER':
            return jsonify({'error': 'Team leader access required'}), 403

    # Capture project info before deletion
    project_info = {
        'id': str(project.id),
        'name': project.name,
        'team_id': team_id
    }

    # Delete all tasks for this project via Task Service
    delete_project_tasks(project_id)

    project.delete()

    # Publish project deleted event
    publish_event('project', 'deleted', project_info, user['id'])

    return jsonify({'message': 'Project deleted successfully'}), 200


# Project viewing endpoints (US5)

@app.route('/<team_id>/projects', methods=['GET'])
@member_required('team_id')
def list_projects(team_id):
    """List projects in a team (members only)."""
    team = Team.objects(id=team_id).first()
    if not team:
        return jsonify({'error': 'Team not found'}), 404

    projects = Project.objects(team=team)

    result = []
    for project in projects:
        project_dict = project.to_dict()
        project_dict['task_count'] = 0  # Placeholder for Task Service
        result.append(project_dict)

    return jsonify(result), 200


@app.route('/projects/<project_id>', methods=['GET'])
@jwt_required
def get_project(project_id):
    """Get project details (members only)."""
    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    # Check member permission for the team
    user = get_current_user()
    team_id = str(project.team.id)

    if not user['is_admin']:
        role = get_user_role_in_team(team_id)
        if role not in ('LEADER', 'MEMBER'):
            return jsonify({'error': 'Team membership required'}), 403

    project_dict = project.to_dict()
    project_dict['task_count'] = 0

    return jsonify(project_dict), 200


@app.route('/health')
def health():
    db_status = "disconnected"
    db_error = None

    try:
        client = get_client()
        client.admin.command('ping')
        db_status = "connected"
    except Exception as e:
        db_error = str(e)

    status = "ok" if db_status == "connected" else "error"
    response = {
        "status": status,
        "service": "team-service",
        "database": db_status
    }
    if db_error:
        response["error"] = db_error

    return jsonify(response), 200 if status == "ok" else 503


# Internal endpoints for Task Service

@app.route('/internal/projects/<project_id>', methods=['GET'])
def internal_get_project(project_id):
    """Get project details for internal service calls."""
    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    return jsonify({
        'id': str(project.id),
        'name': project.name,
        'description': project.description,
        'team_id': str(project.team.id),
        'status': project.status
    }), 200


@app.route('/internal/projects/<project_id>/team-members', methods=['GET'])
def internal_get_project_team_members(project_id):
    """Get team members for a project's team (internal)."""
    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    team_id = str(project.team.id)
    token = request.headers.get('Authorization', '')[7:] if request.headers.get('Authorization') else ''
    members = user_client.get_team_members(team_id, token)

    return jsonify(members), 200


@app.route('/internal/teams/<team_id>', methods=['GET'])
def internal_get_team(team_id):
    """Get team details for internal service calls."""
    team = Team.objects(id=team_id).first()
    if not team:
        return jsonify({'error': 'Team not found'}), 404

    return jsonify({
        'id': str(team.id),
        'name': team.name,
        'description': team.description
    }), 200
