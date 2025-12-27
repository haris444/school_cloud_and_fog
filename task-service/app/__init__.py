import os
import requests
import time
from datetime import datetime, date
from flask import Flask, jsonify, request, Response

from .db import init_db, get_client
from .models import Task, Comment, Project
from .auth import jwt_required, admin_required, get_current_user, get_auth_token, get_user_role_in_team, get_fresh_team_roles
from . import team_client
from .redis_client import get_pubsub, REDIS_CHANNEL
from .events import publish_event

app = Flask(__name__)

# Initialize MongoDB
init_db(app)


# SSE Endpoint for live updates

@app.route('/events')
def sse_events():
    """Server-Sent Events endpoint for real-time updates.

    Accepts token via query parameter since EventSource doesn't support headers.
    """
    # Validate token from query parameter
    token = request.args.get('token')
    if not token:
        return jsonify({'error': 'Token required'}), 401

    # Verify token is valid (simple check - could add more validation)
    import jwt
    import os
    try:
        jwt.decode(token, os.environ.get('JWT_SECRET_KEY', 'dev-secret'), algorithms=['HS256'])
    except jwt.InvalidTokenError:
        return jsonify({'error': 'Invalid token'}), 401

    def generate():
        pubsub = get_pubsub()
        pubsub.subscribe(REDIS_CHANNEL)
        last_heartbeat = time.time()
        heartbeat_interval = 30  # seconds

        try:
            while True:
                # Check for messages with timeout
                message = pubsub.get_message(timeout=1.0)

                if message and message['type'] == 'message':
                    yield f"data: {message['data']}\n\n"

                # Send heartbeat every 30 seconds
                current_time = time.time()
                if current_time - last_heartbeat >= heartbeat_interval:
                    yield ":keepalive\n\n"
                    last_heartbeat = current_time

        except GeneratorExit:
            pubsub.unsubscribe(REDIS_CHANNEL)
            pubsub.close()
        except Exception as e:
            print(f"SSE error: {e}")
            pubsub.unsubscribe(REDIS_CHANNEL)
            pubsub.close()

    return Response(
        generate(),
        mimetype='text/event-stream',
        headers={
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'X-Accel-Buffering': 'no'
        }
    )


# User name resolution helpers

def get_user_service_url():
    """Get User Service URL from environment."""
    return os.environ.get('USER_SERVICE_URL', 'http://user-service:5000')


def get_user_by_id(user_id):
    """Get user details from User Service."""
    url = f"{get_user_service_url()}/internal/users/{user_id}"
    try:
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            return response.json()
        return None
    except requests.RequestException:
        return None


def get_user_name(user_id, user_cache=None):
    """Get user's display name. Uses cache if provided."""
    if not user_id:
        return None

    # Check cache first
    if user_cache and user_id in user_cache:
        user = user_cache[user_id]
        return user.get('full_name') or user.get('username') or f"User {user_id}"

    # Fetch from user service
    user = get_user_by_id(user_id)
    if user:
        first = user.get('first_name', '')
        last = user.get('last_name', '')
        full_name = f"{first} {last}".strip()
        return full_name or user.get('username') or f"User {user_id}"

    return f"User {user_id}"


def enrich_task(task_dict, user_cache=None):
    """Add assignee_name and created_by_name to task dictionary."""
    if task_dict.get('assignee_id'):
        task_dict['assignee_name'] = get_user_name(task_dict['assignee_id'], user_cache)
    else:
        task_dict['assignee_name'] = None

    if task_dict.get('created_by'):
        task_dict['created_by_name'] = get_user_name(task_dict['created_by'], user_cache)
    else:
        task_dict['created_by_name'] = None

    return task_dict


def enrich_comment(comment_dict, user_cache=None):
    """Add author_name to comment dictionary."""
    if comment_dict.get('author_id'):
        comment_dict['author_name'] = get_user_name(comment_dict['author_id'], user_cache)
    else:
        comment_dict['author_name'] = None
    return comment_dict


def build_user_cache_from_team(project_id, token=None):
    """Build a user ID -> user dict cache from project's team members."""
    # Get team_id from local Project
    project = Project.objects(id=project_id).first()
    if not project or not project.team_id:
        return {}

    # Get team members from Team Service
    members = team_client.get_team_members(project.team_id, token)
    cache = {}
    for member in members:
        user_id = member.get('user_id') or member.get('id')
        if user_id:
            cache[user_id] = member
    return cache


def get_project_team_id(project_id):
    """Get the team_id for a project from local database."""
    project = Project.objects(id=project_id).first()
    if project:
        return project.team_id
    return None


def can_user_access_project(project_id, user):
    """Check if user can access a project (is team member or admin)."""
    if user['is_admin']:
        return True

    team_id = get_project_team_id(project_id)
    if not team_id:
        return False

    role = get_user_role_in_team(team_id)
    return role in ('LEADER', 'MEMBER')


def is_user_leader_for_project(project_id, user):
    """Check if user is leader of the project's team or admin."""
    if user['is_admin']:
        return True

    team_id = get_project_team_id(project_id)
    if not team_id:
        return False

    role = get_user_role_in_team(team_id)
    return role == 'LEADER'


# Task CRUD endpoints

@app.route('/', methods=['GET'])
@jwt_required
def list_tasks():
    """List tasks with filters."""
    user = get_current_user()

    # Get filter parameters
    project_id = request.args.get('project_id')
    status = request.args.get('status')
    priority = request.args.get('priority')
    assignee_id = request.args.get('assignee_id', type=int)
    overdue = request.args.get('overdue', '').lower() == 'true'

    # Build query
    query = {}

    if project_id:
        query['project_id'] = project_id
    if status:
        if status not in ('TODO', 'IN_PROGRESS', 'DONE'):
            return jsonify({'error': 'Invalid status value'}), 400
        query['status'] = status
    if priority:
        if priority not in ('LOW', 'MEDIUM', 'HIGH'):
            return jsonify({'error': 'Invalid priority value'}), 400
        query['priority'] = priority
    if assignee_id:
        query['assignee_id'] = assignee_id

    tasks = Task.objects(**query).order_by('-created_at')

    # Filter by overdue if requested
    if overdue:
        today = date.today()
        tasks = [t for t in tasks if t.due_date and t.due_date < today and t.status != 'DONE']
    else:
        tasks = list(tasks)

    # Filter by project access (non-admins only see tasks from their projects)
    if not user['is_admin']:
        accessible_tasks = []
        checked_projects = {}  # Cache project access checks

        for task in tasks:
            pid = task.project_id
            if pid not in checked_projects:
                checked_projects[pid] = can_user_access_project(pid, user)
            if checked_projects[pid]:
                accessible_tasks.append(task)
        tasks = accessible_tasks

    token = get_auth_token()
    result = []
    for t in tasks:
        task_dict = t.to_dict()
        user_cache = build_user_cache_from_team(t.project_id, token)
        result.append(enrich_task(task_dict, user_cache))

    return jsonify(result), 200


@app.route('/', methods=['POST'])
@jwt_required
def create_task():
    """Create a new task (leader only)."""
    user = get_current_user()
    data = request.get_json()

    if not data:
        return jsonify({'error': 'Request body required'}), 400

    title = data.get('title', '').strip()
    description = data.get('description', '').strip() if data.get('description') else None
    project_id = data.get('project_id')
    assignee_id = data.get('assignee_id')
    priority = data.get('priority', 'MEDIUM')
    due_date_str = data.get('due_date')

    # Validate required fields
    if not title:
        return jsonify({'error': 'title is required'}), 400
    if not project_id:
        return jsonify({'error': 'project_id is required'}), 400

    # Validate lengths
    if len(title) > 200:
        return jsonify({'error': 'title must be at most 200 characters'}), 400
    if description and len(description) > 2000:
        return jsonify({'error': 'description must be at most 2000 characters'}), 400

    # Validate priority
    if priority not in ('LOW', 'MEDIUM', 'HIGH'):
        return jsonify({'error': 'Invalid priority value'}), 400

    # Validate project exists (local query - Projects are now in Task Service)
    token = get_auth_token()
    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    # Check leader permission
    if not is_user_leader_for_project(project_id, user):
        return jsonify({'error': 'Team leader access required'}), 403

    # Parse due date if provided
    due_date = None
    if due_date_str:
        try:
            due_date = datetime.strptime(due_date_str, '%Y-%m-%d').date()
        except ValueError:
            return jsonify({'error': 'Invalid due_date format. Use YYYY-MM-DD'}), 400

    # Validate assignee if provided (use team_id from local project)
    if assignee_id:
        if project.team_id and not team_client.is_user_team_member_by_team(project.team_id, assignee_id, token):
            return jsonify({'error': 'Assignee is not a team member'}), 400

    # Create task
    task = Task(
        title=title,
        description=description,
        project_id=project_id,
        assignee_id=assignee_id,
        priority=priority,
        created_by=user['id'],
        due_date=due_date,
        status='TODO'
    )

    # Set assigned_at if task is being created with an assignee
    if assignee_id:
        task.assigned_at = datetime.utcnow()

    task.save()

    task_dict = task.to_dict()
    user_cache = build_user_cache_from_team(project_id, token)

    # Publish task.created event
    publish_event('task', 'created', {
        'id': str(task.id),
        'title': task.title,
        'status': task.status,
        'priority': task.priority,
        'project_id': task.project_id,
        'assignee_id': task.assignee_id
    }, user['id'])

    return jsonify(enrich_task(task_dict, user_cache)), 201


@app.route('/<task_id>', methods=['GET'])
@jwt_required
def get_task(task_id):
    """Get task details."""
    user = get_current_user()

    task = Task.objects(id=task_id).first()
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    # Check access permission
    if not can_user_access_project(task.project_id, user):
        return jsonify({'error': 'Access denied'}), 403

    token = get_auth_token()
    task_dict = task.to_dict()
    user_cache = build_user_cache_from_team(task.project_id, token)
    return jsonify(enrich_task(task_dict, user_cache)), 200


@app.route('/<task_id>', methods=['PUT'])
@jwt_required
def update_task(task_id):
    """Update task details (leader or admin only)."""
    user = get_current_user()

    task = Task.objects(id=task_id).first()
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    # Check leader permission
    if not is_user_leader_for_project(task.project_id, user):
        return jsonify({'error': 'Team leader access required'}), 403

    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    # Update fields if provided
    if 'title' in data:
        title = data['title'].strip() if data['title'] else ''
        if not title:
            return jsonify({'error': 'title cannot be empty'}), 400
        if len(title) > 200:
            return jsonify({'error': 'title must be at most 200 characters'}), 400
        task.title = title

    if 'description' in data:
        description = data['description'].strip() if data['description'] else None
        if description and len(description) > 2000:
            return jsonify({'error': 'description must be at most 2000 characters'}), 400
        task.description = description

    if 'due_date' in data:
        if data['due_date']:
            try:
                task.due_date = datetime.strptime(data['due_date'], '%Y-%m-%d').date()
            except ValueError:
                return jsonify({'error': 'Invalid due_date format. Use YYYY-MM-DD'}), 400
        else:
            task.due_date = None

    if 'assignee_id' in data:
        assignee_id = data['assignee_id']
        if assignee_id:
            token = get_auth_token()
            # Get project to check team membership
            project = Project.objects(id=task.project_id).first()
            if project and project.team_id and not team_client.is_user_team_member_by_team(project.team_id, assignee_id, token):
                return jsonify({'error': 'Assignee is not a team member'}), 400
        task.assignee_id = assignee_id

    if 'priority' in data:
        priority = data['priority']
        if priority not in ('LOW', 'MEDIUM', 'HIGH'):
            return jsonify({'error': 'Invalid priority value'}), 400
        task.priority = priority

    # Note: created_by is immutable - intentionally not updated

    task.save()

    token = get_auth_token()
    task_dict = task.to_dict()
    user_cache = build_user_cache_from_team(task.project_id, token)

    # Publish task.updated event
    publish_event('task', 'updated', {
        'id': str(task.id),
        'title': task.title,
        'status': task.status,
        'priority': task.priority,
        'project_id': task.project_id,
        'assignee_id': task.assignee_id
    }, user['id'])

    return jsonify(enrich_task(task_dict, user_cache)), 200


@app.route('/<task_id>', methods=['DELETE'])
@jwt_required
def delete_task(task_id):
    """Delete a task (leader or admin only)."""
    user = get_current_user()

    task = Task.objects(id=task_id).first()
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    # Check leader permission
    if not is_user_leader_for_project(task.project_id, user):
        return jsonify({'error': 'Team leader access required'}), 403

    # Store task info for event before deleting
    task_info = {
        'id': str(task.id),
        'title': task.title,
        'project_id': task.project_id
    }

    # Cascade delete comments
    Comment.objects(task_id=task_id).delete()

    task.delete()

    # Publish task.deleted event
    publish_event('task', 'deleted', task_info, user['id'])

    return jsonify({'message': 'Task deleted successfully'}), 200


# Status update endpoint

@app.route('/<task_id>/status', methods=['PUT'])
@jwt_required
def update_task_status(task_id):
    """Update task status (assignee, leader, or admin)."""
    user = get_current_user()

    task = Task.objects(id=task_id).first()
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    new_status = data.get('status')
    if not new_status:
        return jsonify({'error': 'status is required'}), 400
    if new_status not in ('TODO', 'IN_PROGRESS', 'DONE'):
        return jsonify({'error': 'status must be TODO, IN_PROGRESS, or DONE'}), 400

    # Check permission: assignee, leader, or admin
    can_update = False

    if user['is_admin']:
        can_update = True
    elif task.assignee_id == user['id']:
        can_update = True
    elif is_user_leader_for_project(task.project_id, user):
        can_update = True

    if not can_update:
        return jsonify({'error': 'Not authorized to update this task'}), 403

    old_status = task.status

    # Handle timestamp tracking based on status transitions
    if new_status == 'IN_PROGRESS' and old_status != 'IN_PROGRESS':
        # Starting work - set started_at
        task.started_at = datetime.utcnow()

    if new_status == 'DONE' and old_status != 'DONE':
        # Completing task - set completed_at
        task.completed_at = datetime.utcnow()

    if old_status == 'DONE' and new_status != 'DONE':
        # Reopening task - clear completed_at
        task.completed_at = None

    if old_status == 'IN_PROGRESS' and new_status == 'TODO':
        # Moving back to TODO - clear started_at
        task.started_at = None

    task.status = new_status
    task.save()

    token = get_auth_token()
    task_dict = task.to_dict()
    user_cache = build_user_cache_from_team(task.project_id, token)

    # Publish task.updated event
    publish_event('task', 'updated', {
        'id': str(task.id),
        'title': task.title,
        'status': task.status,
        'priority': task.priority,
        'project_id': task.project_id,
        'assignee_id': task.assignee_id
    }, user['id'])

    return jsonify(enrich_task(task_dict, user_cache)), 200


# Assign endpoint

@app.route('/<task_id>/assign', methods=['PUT'])
@jwt_required
def assign_task(task_id):
    """Assign or reassign a task (leader only)."""
    user = get_current_user()

    task = Task.objects(id=task_id).first()
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    # Check leader permission
    if not is_user_leader_for_project(task.project_id, user):
        return jsonify({'error': 'Team leader access required'}), 403

    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    assignee_id = data.get('assignee_id')
    token = get_auth_token()

    # Validate assignee if provided (get project for team_id)
    if assignee_id:
        project = Project.objects(id=task.project_id).first()
        if project and project.team_id and not team_client.is_user_team_member_by_team(project.team_id, assignee_id, token):
            return jsonify({'error': 'User is not a team member'}), 400

    # Track assigned_at timestamp changes
    old_assignee = task.assignee_id

    if assignee_id is None:
        # Unassigning - clear assigned_at
        task.assigned_at = None
    elif old_assignee != assignee_id:
        # New assignment or reassignment - update assigned_at
        task.assigned_at = datetime.utcnow()

    task.assignee_id = assignee_id
    task.save()

    # Publish task assignment event
    publish_event('task', 'updated', {
        'id': str(task.id),
        'title': task.title,
        'project_id': task.project_id,
        'assignee_id': task.assignee_id
    }, user['id'])

    task_dict = task.to_dict()
    user_cache = build_user_cache_from_team(task.project_id, token)
    return jsonify(enrich_task(task_dict, user_cache)), 200


# My tasks endpoint

@app.route('/my-tasks', methods=['GET'])
@jwt_required
def my_tasks():
    """Get tasks assigned to current user."""
    user = get_current_user()

    # Get filter parameters
    status = request.args.get('status')
    priority = request.args.get('priority')
    overdue = request.args.get('overdue', '').lower() == 'true'

    # Build query
    query = {'assignee_id': user['id']}

    if status:
        if status not in ('TODO', 'IN_PROGRESS', 'DONE'):
            return jsonify({'error': 'Invalid status value'}), 400
        query['status'] = status
    if priority:
        if priority not in ('LOW', 'MEDIUM', 'HIGH'):
            return jsonify({'error': 'Invalid priority value'}), 400
        query['priority'] = priority

    tasks = Task.objects(**query).order_by('-created_at')

    # Filter by overdue if requested
    if overdue:
        today = date.today()
        tasks = [t for t in tasks if t.due_date and t.due_date < today and t.status != 'DONE']
    else:
        tasks = list(tasks)

    token = get_auth_token()
    result = []
    project_caches = {}  # Cache per project to avoid repeated calls
    for t in tasks:
        if t.project_id not in project_caches:
            project_caches[t.project_id] = build_user_cache_from_team(t.project_id, token)
        task_dict = t.to_dict()
        result.append(enrich_task(task_dict, project_caches[t.project_id]))

    return jsonify(result), 200


# Comment endpoints

@app.route('/<task_id>/comments', methods=['GET'])
@jwt_required
def list_comments(task_id):
    """List comments for a task."""
    user = get_current_user()

    task = Task.objects(id=task_id).first()
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    if not can_user_access_project(task.project_id, user):
        return jsonify({'error': 'Access denied'}), 403

    comments = Comment.objects(task_id=task_id).order_by('created_at')

    token = get_auth_token()
    user_cache = build_user_cache_from_team(task.project_id, token)
    result = [enrich_comment(c.to_dict(), user_cache) for c in comments]

    return jsonify(result), 200


@app.route('/<task_id>/comments', methods=['POST'])
@jwt_required
def add_comment(task_id):
    """Add a comment to a task."""
    user = get_current_user()

    task = Task.objects(id=task_id).first()
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    if not can_user_access_project(task.project_id, user):
        return jsonify({'error': 'Access denied'}), 403

    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    text = data.get('text', '').strip() if data.get('text') else ''

    if not text:
        return jsonify({'error': 'text is required'}), 400
    if len(text) > 2000:
        return jsonify({'error': 'text must be at most 2000 characters'}), 400

    comment = Comment(
        task_id=task_id,
        author_id=user['id'],
        text=text
    )
    comment.save()

    # Publish comment.created event
    publish_event('comment', 'created', {
        'id': str(comment.id),
        'task_id': task_id,
        'text': comment.text,
        'author_id': comment.author_id
    }, user['id'])

    token = get_auth_token()
    user_cache = build_user_cache_from_team(task.project_id, token)
    return jsonify(enrich_comment(comment.to_dict(), user_cache)), 201


@app.route('/<task_id>/comments/<comment_id>', methods=['DELETE'])
@jwt_required
def delete_comment(task_id, comment_id):
    """Delete a comment (author, leader, or admin)."""
    user = get_current_user()

    task = Task.objects(id=task_id).first()
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    comment = Comment.objects(id=comment_id, task_id=task_id).first()
    if not comment:
        return jsonify({'error': 'Comment not found'}), 404

    can_delete = False

    if user['is_admin']:
        can_delete = True
    elif comment.author_id == user['id']:
        can_delete = True
    elif is_user_leader_for_project(task.project_id, user):
        can_delete = True

    if not can_delete:
        return jsonify({'error': 'Not authorized to delete this comment'}), 403

    # Store comment info for event before deleting
    comment_info = {
        'id': str(comment.id),
        'task_id': task_id
    }

    comment.delete()

    # Publish comment.deleted event
    publish_event('comment', 'deleted', comment_info, user['id'])

    return jsonify({'message': 'Comment deleted successfully'}), 200


# Project CRUD endpoints

@app.route('/projects', methods=['POST'])
@jwt_required
def create_project():
    """Create a project in a team (leader only)."""
    user = get_current_user()
    data = request.get_json()

    if not data:
        return jsonify({'error': 'Request body required'}), 400

    name = data.get('name', '').strip()
    description = data.get('description', '').strip() if data.get('description') else None
    team_id = data.get('team_id')

    if not name:
        return jsonify({'error': 'name is required'}), 400
    if not team_id:
        return jsonify({'error': 'team_id is required'}), 400
    if len(name) > 100:
        return jsonify({'error': 'name must be at most 100 characters'}), 400
    if description and len(description) > 500:
        return jsonify({'error': 'description must be at most 500 characters'}), 400

    # Validate team exists
    team = team_client.get_team(team_id)
    if not team:
        return jsonify({'error': 'Team not found'}), 404

    # Check leader permission
    if not user['is_admin']:
        role = get_user_role_in_team(team_id)
        if role != 'LEADER':
            return jsonify({'error': 'Team leader access required'}), 403

    project = Project(name=name, description=description, team_id=team_id, status='ACTIVE')
    project.save()

    # Publish project.created event
    publish_event('project', 'created', {
        'id': str(project.id),
        'name': project.name,
        'team_id': team_id
    }, user['id'])

    project_dict = project.to_dict()
    project_dict['task_count'] = 0

    return jsonify(project_dict), 201


@app.route('/<team_id>/projects', methods=['POST'])
@jwt_required
def create_project_in_team(team_id):
    """Create a project in a team (leader only) - alternate route."""
    user = get_current_user()
    data = request.get_json() or {}

    # Inject team_id from URL
    data['team_id'] = team_id

    name = data.get('name', '').strip()
    description = data.get('description', '').strip() if data.get('description') else None

    if not name:
        return jsonify({'error': 'name is required'}), 400
    if len(name) > 100:
        return jsonify({'error': 'name must be at most 100 characters'}), 400
    if description and len(description) > 500:
        return jsonify({'error': 'description must be at most 500 characters'}), 400

    # Validate team exists
    team = team_client.get_team(team_id)
    if not team:
        return jsonify({'error': 'Team not found'}), 404

    # Check leader permission
    if not user['is_admin']:
        role = get_user_role_in_team(team_id)
        if role != 'LEADER':
            return jsonify({'error': 'Team leader access required'}), 403

    project = Project(name=name, description=description, team_id=team_id, status='ACTIVE')
    project.save()

    # Publish project.created event
    publish_event('project', 'created', {
        'id': str(project.id),
        'name': project.name,
        'team_id': team_id
    }, user['id'])

    project_dict = project.to_dict()
    project_dict['task_count'] = 0

    return jsonify(project_dict), 201


@app.route('/projects', methods=['GET'])
@jwt_required
def list_all_projects():
    """List all accessible projects based on user permissions."""
    user = get_current_user()
    token = get_auth_token()

    if user['is_admin']:
        projects = Project.objects.all()
    else:
        # Get user's teams
        fresh_team_roles = get_fresh_team_roles(user['id'])
        team_ids = [role['team_id'] for role in fresh_team_roles]
        if not team_ids:
            return jsonify({'projects': [], 'total': 0}), 200
        projects = Project.objects(team_id__in=team_ids)

    result = []
    for project in projects:
        project_dict = project.to_dict()
        project_dict['is_orphaned'] = project.team_id is None
        # Get team name
        if project.team_id:
            team_info = team_client.get_team(project.team_id, token)
            project_dict['team_name'] = team_info.get('name') if team_info else None
        else:
            project_dict['team_name'] = None
        project_dict['task_count'] = Task.objects(project_id=str(project.id)).count()
        result.append(project_dict)

    return jsonify({'projects': result, 'total': len(result)}), 200


@app.route('/<team_id>/projects', methods=['GET'])
@jwt_required
def list_team_projects(team_id):
    """List projects in a team (members only)."""
    user = get_current_user()

    # Validate team exists
    team = team_client.get_team(team_id)
    if not team:
        return jsonify({'error': 'Team not found'}), 404

    # Check membership
    if not user['is_admin']:
        role = get_user_role_in_team(team_id)
        if role not in ('LEADER', 'MEMBER'):
            return jsonify({'error': 'Team membership required'}), 403

    projects = Project.objects(team_id=team_id)

    result = []
    for project in projects:
        project_dict = project.to_dict()
        project_dict['task_count'] = Task.objects(project_id=str(project.id)).count()
        result.append(project_dict)

    return jsonify(result), 200


@app.route('/projects/<project_id>', methods=['GET'])
@jwt_required
def get_project(project_id):
    """Get project details."""
    user = get_current_user()

    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    # Handle orphaned projects
    if not project.team_id:
        if not user['is_admin']:
            return jsonify({'error': 'Admin access required for orphaned projects'}), 403
    else:
        # Check member permission
        if not user['is_admin']:
            role = get_user_role_in_team(project.team_id)
            if role not in ('LEADER', 'MEMBER'):
                return jsonify({'error': 'Team membership required'}), 403

    project_dict = project.to_dict()
    project_dict['task_count'] = Task.objects(project_id=project_id).count()

    return jsonify(project_dict), 200


@app.route('/projects/<project_id>', methods=['PUT'])
@jwt_required
def update_project(project_id):
    """Update a project (leader or admin only)."""
    user = get_current_user()

    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    # Check permission
    if not user['is_admin']:
        if not project.team_id:
            return jsonify({'error': 'Only admins can update orphaned projects'}), 403
        role = get_user_role_in_team(project.team_id)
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
        'team_id': project.team_id
    }, user['id'])

    project_dict = project.to_dict()
    project_dict['task_count'] = Task.objects(project_id=project_id).count()

    return jsonify(project_dict), 200


@app.route('/projects/<project_id>/status', methods=['PUT'])
@jwt_required
def update_project_status(project_id):
    """Change project status (leader only)."""
    user = get_current_user()

    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    # Check leader permission
    if not user['is_admin']:
        if not project.team_id:
            return jsonify({'error': 'Only admins can update orphaned projects'}), 403
        role = get_user_role_in_team(project.team_id)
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
        'team_id': project.team_id
    }, user['id'])

    project_dict = project.to_dict()
    project_dict['task_count'] = Task.objects(project_id=project_id).count()

    return jsonify(project_dict), 200


@app.route('/projects/<project_id>/team', methods=['PUT'])
@jwt_required
def reassign_project_team(project_id):
    """Reassign a project to a different team."""
    user = get_current_user()

    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'error': 'Request body required'}), 400

    new_team_id = data.get('team_id')
    old_team_id = project.team_id
    old_team_name = None
    if old_team_id:
        old_team = team_client.get_team(old_team_id)
        old_team_name = old_team.get('name') if old_team else None

    # Validate new team if provided
    new_team = None
    if new_team_id:
        new_team = team_client.get_team(new_team_id)
        if not new_team:
            return jsonify({'error': 'Target team not found'}), 404

    # Permission check
    if not user['is_admin']:
        if old_team_id:
            return jsonify({'error': 'Only admins can reassign projects from existing teams'}), 403
        if not new_team_id:
            return jsonify({'error': 'Only admins can orphan projects'}), 403
        role = get_user_role_in_team(new_team_id)
        if role != 'LEADER':
            return jsonify({'error': 'You must be a leader of the target team'}), 403

    # Update project team
    project.team_id = new_team_id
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
    project_dict['is_orphaned'] = project.team_id is None
    project_dict['team_name'] = new_team.get('name') if new_team else None
    project_dict['old_team_name'] = old_team_name
    project_dict['task_count'] = Task.objects(project_id=project_id).count()

    return jsonify(project_dict), 200


@app.route('/projects/<project_id>', methods=['DELETE'])
@jwt_required
def delete_project(project_id):
    """Delete a project with cascade (leader only)."""
    user = get_current_user()

    project = Project.objects(id=project_id).first()
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    # Check leader permission
    if not user['is_admin']:
        if not project.team_id:
            return jsonify({'error': 'Only admins can delete orphaned projects'}), 403
        role = get_user_role_in_team(project.team_id)
        if role != 'LEADER':
            return jsonify({'error': 'Team leader access required'}), 403

    # Capture project info before deletion
    project_info = {
        'id': str(project.id),
        'name': project.name,
        'team_id': project.team_id
    }

    # Cascade delete: comments for each task, then tasks, then project
    tasks = Task.objects(project_id=project_id)
    for task in tasks:
        Comment.objects(task_id=str(task.id)).delete()
    Task.objects(project_id=project_id).delete()

    project.delete()

    # Publish project deleted event
    publish_event('project', 'deleted', project_info, user['id'])

    return jsonify({'message': 'Project deleted successfully'}), 200


# Internal endpoints for cross-service communication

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
        'team_id': project.team_id,
        'status': project.status
    }), 200


@app.route('/internal/projects/count-by-team/<team_id>', methods=['GET'])
def internal_count_projects(team_id):
    """Count projects in a team (for Team Service)."""
    count = Project.objects(team_id=team_id).count()
    return jsonify({'count': count}), 200


@app.route('/internal/projects/orphan-by-team/<team_id>', methods=['PUT'])
def internal_orphan_projects(team_id):
    """Orphan all projects for a team (called by Team Service on team delete)."""
    count = Project.objects(team_id=team_id).update(set__team_id=None)
    return jsonify({'count': count}), 200


@app.route('/internal/tasks/project/<project_id>', methods=['DELETE'])
def internal_delete_project_tasks(project_id):
    """Delete all tasks for a project (called by Team Service on project delete)."""
    # First delete all comments for tasks in this project
    tasks = Task.objects(project_id=project_id)
    for task in tasks:
        Comment.objects(task_id=str(task.id)).delete()

    # Then delete the tasks
    result = Task.objects(project_id=project_id).delete()

    return jsonify({'deleted_count': result}), 200


@app.route('/internal/tasks/project/<project_id>/count', methods=['GET'])
def internal_count_project_tasks(project_id):
    """Count tasks for a project (called by Team Service)."""
    count = Task.objects(project_id=project_id).count()
    return jsonify({'count': count}), 200


@app.route('/internal/tasks/unassign/<int:user_id>', methods=['PUT'])
def internal_unassign_user_tasks(user_id):
    """Unassign all tasks from a user for a specific team's projects."""
    team_id = request.args.get('team_id')

    if not team_id:
        return jsonify({'error': 'team_id query parameter required'}), 400

    # Get all tasks assigned to this user
    tasks = Task.objects(assignee_id=user_id)

    updated_count = 0

    for task in tasks:
        # Check if task's project belongs to the specified team (local query)
        project = Project.objects(id=task.project_id).first()
        if project and project.team_id == team_id:
            task.assignee_id = None
            task.save()
            updated_count += 1

    return jsonify({'updated_count': updated_count}), 200


# Metrics endpoint

def calculate_team_metrics(tasks, team_id, team_name):
    """Calculate aggregated metrics for a team."""
    completed_tasks = [t for t in tasks if t.completed_at]

    if not completed_tasks:
        return {
            'team_id': team_id,
            'team_name': team_name,
            'avg_cycle_time_hours': None,
            'avg_active_time_hours': None,
            'completed_count': 0,
            'throughput_per_day': 0
        }

    cycle_times = []
    active_times = []

    for task in completed_tasks:
        if task.assigned_at and task.completed_at:
            delta = task.completed_at - task.assigned_at
            cycle_times.append(delta.total_seconds() / 3600)

        if task.started_at and task.completed_at:
            delta = task.completed_at - task.started_at
            active_times.append(delta.total_seconds() / 3600)
        elif task.completed_at and not task.started_at:
            # Task skipped IN_PROGRESS
            active_times.append(0)

    avg_cycle = round(sum(cycle_times) / len(cycle_times), 2) if cycle_times else None
    avg_active = round(sum(active_times) / len(active_times), 2) if active_times else None

    return {
        'team_id': team_id,
        'team_name': team_name,
        'avg_cycle_time_hours': avg_cycle,
        'avg_active_time_hours': avg_active,
        'completed_count': len(completed_tasks),
        'throughput_per_day': round(len(completed_tasks) / 30, 2)  # Default to 30 days
    }


def calculate_throughput_trend(tasks, days):
    """Calculate daily task completion counts for trend chart."""
    from collections import defaultdict
    from datetime import timedelta

    # Get completed tasks with completed_at
    completed_tasks = [t for t in tasks if t.completed_at]

    # Group by date
    daily_counts = defaultdict(int)
    for task in completed_tasks:
        date_str = task.completed_at.strftime('%Y-%m-%d')
        daily_counts[date_str] += 1

    # Generate trend for last N days (max 90 for trend data)
    trend_days = min(days, 90)
    today = date.today()
    trend = []

    for i in range(trend_days - 1, -1, -1):
        d = today - timedelta(days=i)
        date_str = d.strftime('%Y-%m-%d')
        trend.append({
            'date': date_str,
            'count': daily_counts.get(date_str, 0)
        })

    return trend


@app.route('/metrics', methods=['GET'])
@jwt_required
def get_metrics():
    """Get performance metrics for dashboard."""
    user = get_current_user()
    token = get_auth_token()

    # Parse query parameters
    days = request.args.get('days', 30, type=int)
    team_id_filter = request.args.get('team_id')

    # Validate days parameter
    if days < 1 or days > 365:
        return jsonify({'error': 'days must be between 1 and 365'}), 400

    # Calculate date range
    from datetime import timedelta
    cutoff_date = datetime.utcnow() - timedelta(days=days)

    # Get all completed tasks within the date range
    query = {
        'status': 'DONE',
        'completed_at__gte': cutoff_date
    }

    all_tasks = list(Task.objects(**query))

    # Get user's accessible teams - use fresh roles to avoid stale JWT data
    fresh_team_roles = get_fresh_team_roles(user['id'])

    if user['is_admin']:
        # Admin can see all teams
        # Also get teams from all projects in tasks (local query)
        accessible_team_ids = set()
        for t in all_tasks:
            project = Project.objects(id=t.project_id).first()
            if project and project.team_id:
                accessible_team_ids.add(project.team_id)
    else:
        # Non-admin can only see their teams
        accessible_team_ids = {tr['team_id'] for tr in fresh_team_roles}

    # Filter by team_id if specified
    if team_id_filter:
        if team_id_filter not in accessible_team_ids and not user['is_admin']:
            return jsonify({'error': 'Access denied to team'}), 403
        accessible_team_ids = {team_id_filter}

    # Group tasks by team
    tasks_by_team = {}
    project_team_cache = {}

    for task in all_tasks:
        project_id = task.project_id

        # Get team_id for project (with caching - local query)
        if project_id not in project_team_cache:
            project = Project.objects(id=project_id).first()
            project_team_cache[project_id] = project.team_id if project else None

        team_id = project_team_cache[project_id]

        if team_id and (user['is_admin'] or team_id in accessible_team_ids):
            if team_id not in tasks_by_team:
                tasks_by_team[team_id] = []
            tasks_by_team[team_id].append(task)

    # Calculate team metrics
    team_metrics = []
    for team_id, tasks in tasks_by_team.items():
        # Get team name from Team Service
        team_info = team_client.get_team(team_id, token)
        team_name = team_info.get('name', f'Team {team_id}') if team_info else f'Team {team_id}'

        metrics = calculate_team_metrics(tasks, team_id, team_name)
        metrics['throughput_per_day'] = round(metrics['completed_count'] / days, 2)
        team_metrics.append(metrics)

    # Calculate assignee metrics
    assignee_metrics = []
    for team_id, tasks in tasks_by_team.items():
        # Group by assignee
        tasks_by_assignee = {}
        for task in tasks:
            if task.assignee_id:
                if task.assignee_id not in tasks_by_assignee:
                    tasks_by_assignee[task.assignee_id] = []
                tasks_by_assignee[task.assignee_id].append(task)

        team_info = team_client.get_team(team_id, token)
        team_name = team_info.get('name', f'Team {team_id}') if team_info else f'Team {team_id}'

        for assignee_id, assignee_tasks in tasks_by_assignee.items():
            completed_tasks = [t for t in assignee_tasks if t.completed_at]

            if not completed_tasks:
                continue

            cycle_times = []
            active_times = []

            for task in completed_tasks:
                if task.assigned_at and task.completed_at:
                    delta = task.completed_at - task.assigned_at
                    cycle_times.append(delta.total_seconds() / 3600)

                if task.started_at and task.completed_at:
                    delta = task.completed_at - task.started_at
                    active_times.append(delta.total_seconds() / 3600)
                elif task.completed_at and not task.started_at:
                    active_times.append(0)

            avg_cycle = round(sum(cycle_times) / len(cycle_times), 2) if cycle_times else None
            avg_active = round(sum(active_times) / len(active_times), 2) if active_times else None

            # Get user name
            user_name = get_user_name(assignee_id)

            assignee_metrics.append({
                'user_id': assignee_id,
                'user_name': user_name,
                'team_id': team_id,
                'team_name': team_name,
                'avg_cycle_time_hours': avg_cycle,
                'avg_active_time_hours': avg_active,
                'completed_count': len(completed_tasks)
            })

    # Calculate throughput trend (using all accessible tasks)
    all_accessible_tasks = []
    for tasks in tasks_by_team.values():
        all_accessible_tasks.extend(tasks)

    throughput_trend = calculate_throughput_trend(all_accessible_tasks, days)

    return jsonify({
        'team_metrics': team_metrics,
        'assignee_metrics': assignee_metrics,
        'throughput_trend': throughput_trend,
        'period_days': days,
        'generated_at': datetime.utcnow().isoformat() + 'Z'
    }), 200


# Health endpoint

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

    status = "healthy" if db_status == "connected" else "unhealthy"
    response = {
        "status": status,
        "service": "task-service",
        "mongodb": db_status
    }
    if db_error:
        response["error"] = db_error

    return jsonify(response), 200 if status == "healthy" else 503
