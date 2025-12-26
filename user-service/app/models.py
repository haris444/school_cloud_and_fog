import re
from werkzeug.security import generate_password_hash, check_password_hash
from .db import get_db_connection


def is_valid_email(email):
    """Validate email format."""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None


def is_valid_username(username):
    """Validate username format (alphanumeric and underscores, 3-50 chars)."""
    pattern = r'^[a-zA-Z0-9_]{3,50}$'
    return re.match(pattern, username) is not None


# User CRUD operations

def create_user(username, email, password, first_name, last_name, is_admin=False, is_active=False):
    """Create a new user and return the user dict."""
    conn = get_db_connection()
    cur = conn.cursor()
    hashed_password = generate_password_hash(password)
    cur.execute('''
        INSERT INTO users (username, email, password, first_name, last_name, is_admin, is_active)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        RETURNING id, username, email, first_name, last_name, is_admin, is_active
    ''', (username, email, hashed_password, first_name, last_name, is_admin, is_active))
    row = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return {
        'id': row[0],
        'username': row[1],
        'email': row[2],
        'first_name': row[3],
        'last_name': row[4],
        'is_admin': row[5],
        'is_active': row[6]
    }


def get_user_by_id(user_id):
    """Get user by ID."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('''
        SELECT id, username, email, password, first_name, last_name, is_admin, is_active
        FROM users WHERE id = %s
    ''', (user_id,))
    row = cur.fetchone()
    cur.close()
    conn.close()
    if row:
        return {
            'id': row[0],
            'username': row[1],
            'email': row[2],
            'password': row[3],
            'first_name': row[4],
            'last_name': row[5],
            'is_admin': row[6],
            'is_active': row[7]
        }
    return None


def get_user_by_username(username):
    """Get user by username."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('''
        SELECT id, username, email, password, first_name, last_name, is_admin, is_active
        FROM users WHERE username = %s
    ''', (username,))
    row = cur.fetchone()
    cur.close()
    conn.close()
    if row:
        return {
            'id': row[0],
            'username': row[1],
            'email': row[2],
            'password': row[3],
            'first_name': row[4],
            'last_name': row[5],
            'is_admin': row[6],
            'is_active': row[7]
        }
    return None


def get_user_by_email(email):
    """Get user by email."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('''
        SELECT id, username, email, password, first_name, last_name, is_admin, is_active
        FROM users WHERE email = %s
    ''', (email,))
    row = cur.fetchone()
    cur.close()
    conn.close()
    if row:
        return {
            'id': row[0],
            'username': row[1],
            'email': row[2],
            'password': row[3],
            'first_name': row[4],
            'last_name': row[5],
            'is_admin': row[6],
            'is_active': row[7]
        }
    return None


def get_all_users():
    """Get all users."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('''
        SELECT id, username, email, first_name, last_name, is_admin, is_active
        FROM users ORDER BY id
    ''')
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [{
        'id': row[0],
        'username': row[1],
        'email': row[2],
        'first_name': row[3],
        'last_name': row[4],
        'is_admin': row[5],
        'is_active': row[6]
    } for row in rows]


def update_user_active_status(user_id, is_active):
    """Update user's active status."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('''
        UPDATE users SET is_active = %s WHERE id = %s
        RETURNING id, username, email, first_name, last_name, is_admin, is_active
    ''', (is_active, user_id))
    row = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    if row:
        return {
            'id': row[0],
            'username': row[1],
            'email': row[2],
            'first_name': row[3],
            'last_name': row[4],
            'is_admin': row[5],
            'is_active': row[6]
        }
    return None


def update_user_admin_status(user_id, is_admin):
    """Update user's admin status."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('''
        UPDATE users SET is_admin = %s WHERE id = %s
        RETURNING id, username, email, first_name, last_name, is_admin, is_active
    ''', (is_admin, user_id))
    row = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    if row:
        return {
            'id': row[0],
            'username': row[1],
            'email': row[2],
            'first_name': row[3],
            'last_name': row[4],
            'is_admin': row[5],
            'is_active': row[6]
        }
    return None


def delete_user(user_id):
    """Delete a user by ID."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('DELETE FROM users WHERE id = %s RETURNING id', (user_id,))
    row = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return row is not None


def count_admins():
    """Count total number of admin users."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('SELECT COUNT(*) FROM users WHERE is_admin = TRUE')
    count = cur.fetchone()[0]
    cur.close()
    conn.close()
    return count


def verify_password(user, password):
    """Verify a user's password."""
    return check_password_hash(user['password'], password)


# TeamRole operations

def get_user_team_roles(user_id):
    """Get all team roles for a user."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('''
        SELECT team_id, role FROM team_roles WHERE user_id = %s
    ''', (user_id,))
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [{'team_id': row[0], 'role': row[1]} for row in rows]


def get_users_by_team(team_id):
    """Get all users in a team with their roles."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('''
        SELECT u.id, u.username, u.first_name, u.last_name, tr.role
        FROM users u
        JOIN team_roles tr ON u.id = tr.user_id
        WHERE tr.team_id = %s
    ''', (team_id,))
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [{
        'id': row[0],
        'user_id': row[0],  # Alias for frontend compatibility
        'username': row[1],
        'first_name': row[2],
        'last_name': row[3],
        'full_name': f"{row[2] or ''} {row[3] or ''}".strip() or row[1],
        'role': row[4]
    } for row in rows]


def add_team_role(user_id, team_id, role):
    """Add a team role for a user."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('''
        INSERT INTO team_roles (user_id, team_id, role)
        VALUES (%s, %s, %s)
        ON CONFLICT (user_id, team_id) DO UPDATE SET role = EXCLUDED.role
        RETURNING id, user_id, team_id, role
    ''', (user_id, team_id, role))
    row = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return {'id': row[0], 'user_id': row[1], 'team_id': row[2], 'role': row[3]}


def remove_team_role(user_id, team_id):
    """Remove a team role for a user."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('''
        DELETE FROM team_roles WHERE user_id = %s AND team_id = %s RETURNING id
    ''', (user_id, team_id))
    row = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return row is not None


def remove_all_team_roles(team_id):
    """Remove all team roles for a team (cascade delete)."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('DELETE FROM team_roles WHERE team_id = %s', (team_id,))
    count = cur.rowcount
    conn.commit()
    cur.close()
    conn.close()
    return count


def update_team_role(user_id, team_id, role):
    """Update a user's role in a team."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute('''
        UPDATE team_roles SET role = %s WHERE user_id = %s AND team_id = %s
        RETURNING id, user_id, team_id, role
    ''', (role, user_id, team_id))
    row = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    if row:
        return {'id': row[0], 'user_id': row[1], 'team_id': row[2], 'role': row[3]}
    return None
