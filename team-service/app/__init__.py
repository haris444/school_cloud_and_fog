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


def get_project_task_count(project_id):
    """Get task count for a project via Task Service."""
    url = f"{get_task_service_url()}/internal/tasks/project/{project_id}/count"
    try:
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            return response.json().get('count', 0)
    except requests.RequestException:
        pass
    return 0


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
    """Create a new team (admin only). Leader is optional - teams can be created empty."""
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    name = data.get('name', '').strip()
    description = data.get('description', '').strip() if data.get('description') else None
    leader_id = data.get('leader_id')  # Optional

    # Validate required fields
    if not name:
        return jsonify({'error': 'name is required'}), 400

    # Validate name length
    if len(name) > 100:
        return jsonify({'error': 'name must be at most 100 characters'}), 400
    if description and len(description) > 500:
        return jsonify({'error': 'description must be at most 500 characters'}), 400

    # Check name uniqueness
    if Team.name_exists(name):
        return jsonify({'error': 'Team name already exists'}), 409

    # Validate leader if provided
    member_count = 0
    if leader_id:
        leader = user_client.get_user(leader_id)
        if not leader:
            return jsonify({'error': 'Leader user not found'}), 404
        if not leader.get('is_active'):
            return jsonify({'error': 'Leader user is not active'}), 400

    # Create team
    team = Team(name=name, description=description)
    team.save()

    # Add leader role via User Service if leader provided
    if leader_id:
        role_result = user_client.add_team_role(leader_id, str(team.id), 'LEADER')
        if not role_result:
            # Rollback team creation if role assignment fails
            team.delete()
            return jsonify({'error': 'Failed to assign leader role'}), 500
        member_count = 1

    team_dict = team.to_dict()
    team_dict['member_count'] = member_count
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


@app.route('/<team_id>/leave', methods=['DELETE'])
@member_required('team_id')
def leave_team(team_id):
    """Leave a team voluntarily (any team member)."""
    # Validate team exists
    team = Team.objects(id=team_id).first()
    if not team:
        return jsonify({'error': 'Team not found'}), 404

    user = get_current_user()
    user_id = user['id']

    # Get current members and find the user
    token = request.headers.get('Authorization', '')[7:]
    members = user_client.get_team_members(team_id, token)
    member = next((m for m in members if m.get('id') == user_id), None)

    if not member:
        return jsonify({'error': 'You are not a member of this team'}), 400

    # Check last leader protection
    if member.get('role') == 'LEADER':
        leader_count = sum(1 for m in members if m.get('role') == 'LEADER')
        if leader_count <= 1:
            return jsonify({'error': 'Cannot leave team: you are the last leader. Promote another member first.'}), 400

    # Remove team role
    if not user_client.remove_team_role(user_id, team_id):
        return jsonify({'error': 'Failed to leave team'}), 500

    # Unassign all tasks from this user for this team
    unassign_user_tasks(user_id, team_id)

    # Publish member.removed event
    publish_event('member', 'removed', {
        'team_id': team_id,
        'user_id': user_id
    }, user_id)

    return jsonify({'message': 'You have left the team'}), 200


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
    """Delete team with cascade (admin only). Projects are orphaned, not deleted."""
    team = Team.objects(id=team_id).first()
    if not team:
        return jsonify({'error': 'Team not found'}), 404

    # Store team info for event before deleting
    team_info = {
        'id': str(team.id),
        'name': team.name
    }
    user = get_current_user()

    # Orphan all projects in the team (set team=None instead of deleting)
    # This preserves projects and their tasks for admin visibility
    orphaned_count = Project.objects(team=team).update(set__team=None)

    # Remove all team roles via User Service
    user_client.remove_all_team_roles(team_id)

    # Delete the team
    team.delete()

    # Publish team.deleted event
    publish_event('team', 'deleted', team_info, user['id'])

    return jsonify({
        'message': 'Team deleted successfully',
        'orphaned_projects': orphaned_count
    }), 200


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
    """Update a project (leader or admin only)."""
    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    # Check permission - admin can update any project, leader can update their team's projects
    user = get_current_user()
    team_id = str(project.team.id) if project.team else None

    if not user['is_admin']:
        if not team_id:
            return jsonify({'error': 'Only admins can update orphaned projects'}), 403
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


@app.route('/projects/<project_id>/team', methods=['PUT'])
@jwt_required
def reassign_project_team(project_id):
    """Reassign a project to a different team (admin or leader of target team).

    - Admin can assign any project to any team (or unassign to orphan)
    - Leader can only assign orphaned projects to their own team
    """
    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    user = get_current_user()
    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    new_team_id = data.get('team_id')  # Can be null to orphan the project
    old_team_id = str(project.team.id) if project.team else None
    old_team_name = project.team.name if project.team else None

    # Validate new team if provided
    new_team = None
    if new_team_id:
        new_team = Team.objects(id=new_team_id).first()
        if not new_team:
            return jsonify({'error': 'Target team not found'}), 404

    # Permission check
    if not user['is_admin']:
        # Non-admin can only assign orphaned projects to teams they lead
        if old_team_id:
            return jsonify({'error': 'Only admins can reassign projects from existing teams'}), 403
        if not new_team_id:
            return jsonify({'error': 'Only admins can orphan projects'}), 403
        # Check if user is leader of target team
        role = get_user_role_in_team(new_team_id)
        if role != 'LEADER':
            return jsonify({'error': 'You must be a leader of the target team'}), 403

    # Update project team
    project.team = new_team
    project.save()

    # Publish project updated event
    publish_event('project', 'updated', {
        'id': str(project.id),
        'name': project.name,
        'team_id': new_team_id,
        'old_team_id': old_team_id,
        'reassigned': True
    }, user['id'])

    project_dict = project.to_dict()
    project_dict['is_orphaned'] = project.team is None
    project_dict['team_name'] = new_team.name if new_team else None
    project_dict['old_team_name'] = old_team_name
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
        project_dict['task_count'] = get_project_task_count(str(project.id))
        result.append(project_dict)

    return jsonify(result), 200


@app.route('/projects/<project_id>', methods=['GET'])
@jwt_required
def get_project(project_id):
    """Get project details (members only, admins can see orphaned)."""
    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    user = get_current_user()

    # Handle orphaned projects (no team)
    if not project.team:
        if not user['is_admin']:
            return jsonify({'error': 'Admin access required for orphaned projects'}), 403
    else:
        # Check member permission for the team
        team_id = str(project.team.id)
        if not user['is_admin']:
            role = get_user_role_in_team(team_id)
            if role not in ('LEADER', 'MEMBER'):
                return jsonify({'error': 'Team membership required'}), 403

    project_dict = project.to_dict()
    project_dict['task_count'] = get_project_task_count(project_id)

    return jsonify(project_dict), 200


@app.route('/projects', methods=['GET'])
@jwt_required
def list_all_projects():
    """List all accessible projects based on user permissions.

    - Admin: sees all projects including orphaned (team=null)
    - Regular user: sees only projects from teams they belong to
    """
    user = get_current_user()
    token = request.headers.get('Authorization', '')[7:]

    if user['is_admin']:
        # Admin sees all projects
        projects = Project.objects.all()
    else:
        # Regular user sees projects from their teams only
        fresh_team_roles = user_client.get_user_team_roles(user['id'], token)
        team_ids = [role['team_id'] for role in fresh_team_roles]
        if not team_ids:
            return jsonify({'projects': [], 'total': 0}), 200
        projects = Project.objects(team__in=team_ids)

    result = []
    for project in projects:
        project_dict = project.to_dict()
        project_dict['is_orphaned'] = project.team is None
        project_dict['team_name'] = project.team.name if project.team else None
        project_dict['task_count'] = get_project_task_count(str(project.id))
        result.append(project_dict)

    return jsonify({'projects': result, 'total': len(result)}), 200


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
