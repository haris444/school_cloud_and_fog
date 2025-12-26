import os
import psycopg2


def get_db_connection():
    """Get a new database connection."""
    return psycopg2.connect(
        host=os.environ.get('POSTGRES_HOST', 'postgres'),
        database=os.environ.get('POSTGRES_DB', 'pms_users'),
        user=os.environ.get('POSTGRES_USER', 'pms_user'),
        password=os.environ.get('POSTGRES_PASSWORD', 'pms_password')
    )


def init_db():
    """Initialize database schema."""
    conn = get_db_connection()
    cur = conn.cursor()

    # Create users table
    cur.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            username VARCHAR(50) UNIQUE NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            first_name VARCHAR(100) NOT NULL,
            last_name VARCHAR(100) NOT NULL,
            is_admin BOOLEAN DEFAULT FALSE,
            is_active BOOLEAN DEFAULT FALSE
        )
    ''')

    # Create team_roles table
    cur.execute('''
        CREATE TABLE IF NOT EXISTS team_roles (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            team_id VARCHAR(24) NOT NULL,
            role VARCHAR(10) NOT NULL CHECK (role IN ('LEADER', 'MEMBER')),
            UNIQUE(user_id, team_id)
        )
    ''')

    # Create indexes
    cur.execute('CREATE INDEX IF NOT EXISTS idx_team_roles_user_id ON team_roles(user_id)')
    cur.execute('CREATE INDEX IF NOT EXISTS idx_team_roles_team_id ON team_roles(team_id)')
    cur.execute('CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)')
    cur.execute('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)')

    conn.commit()
    cur.close()
    conn.close()
