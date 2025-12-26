from datetime import datetime, date
from flask import Flask, jsonify, request

from .db import init_db, get_client
from .models import Task, Comment
from .auth import jwt_required, admin_required, get_current_user, get_auth_token, get_user_role_in_team
from . import team_client

app = Flask(__name__)

# Initialize MongoDB
init_db(app)


def get_project_team_id(project_id):
    """Get the team_id for a project from Team Service."""
    token = get_auth_token()
    project = team_client.get_project(project_id, token)
    if project:
        return project.get('team_id')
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

    return jsonify([t.to_dict() for t in tasks]), 200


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

    # Validate project exists
    token = get_auth_token()
    project = team_client.get_project(project_id, token)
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

    # Validate assignee if provided
    if assignee_id:
        if not team_client.is_user_team_member(project_id, assignee_id, token):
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
    task.save()

    return jsonify(task.to_dict()), 201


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

    return jsonify(task.to_dict()), 200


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
            if not team_client.is_user_team_member(task.project_id, assignee_id, token):
                return jsonify({'error': 'Assignee is not a team member'}), 400
        task.assignee_id = assignee_id

    if 'priority' in data:
        priority = data['priority']
        if priority not in ('LOW', 'MEDIUM', 'HIGH'):
            return jsonify({'error': 'Invalid priority value'}), 400
        task.priority = priority

    # Note: created_by is immutable - intentionally not updated

    task.save()

    return jsonify(task.to_dict()), 200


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

    # Cascade delete comments
    Comment.objects(task_id=task_id).delete()

    task.delete()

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

    status = data.get('status')
    if not status:
        return jsonify({'error': 'status is required'}), 400
    if status not in ('TODO', 'IN_PROGRESS', 'DONE'):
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

    task.status = status
    task.save()

    return jsonify(task.to_dict()), 200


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

    # Validate assignee if provided
    if assignee_id:
        token = get_auth_token()
        if not team_client.is_user_team_member(task.project_id, assignee_id, token):
            return jsonify({'error': 'User is not a team member'}), 400

    task.assignee_id = assignee_id
    task.save()

    return jsonify(task.to_dict()), 200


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

    return jsonify([t.to_dict() for t in tasks]), 200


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

    return jsonify([c.to_dict() for c in comments]), 200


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

    return jsonify(comment.to_dict()), 201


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

    comment.delete()

    return jsonify({'message': 'Comment deleted successfully'}), 200


# Internal endpoints for cross-service communication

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


@app.route('/internal/tasks/unassign/<int:user_id>', methods=['PUT'])
def internal_unassign_user_tasks(user_id):
    """Unassign all tasks from a user for a specific team's projects."""
    team_id = request.args.get('team_id')

    if not team_id:
        return jsonify({'error': 'team_id query parameter required'}), 400

    # Get all tasks assigned to this user
    tasks = Task.objects(assignee_id=user_id)

    updated_count = 0
    token = get_auth_token()

    for task in tasks:
        # Check if task's project belongs to the specified team
        project = team_client.get_project(task.project_id, token)
        if project and project.get('team_id') == team_id:
            task.assignee_id = None
            task.save()
            updated_count += 1

    return jsonify({'updated_count': updated_count}), 200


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
