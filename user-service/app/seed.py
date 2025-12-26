from .models import get_user_by_username, create_user


def seed_admin():
    """Seed the default admin user if it doesn't exist."""
    admin = get_user_by_username('admin')
    if admin:
        print('Admin user already exists, skipping seed.')
        return admin

    print('Creating default admin user...')
    admin = create_user(
        username='admin',
        email='admin@pms.local',
        password='admin123',
        first_name='System',
        last_name='Administrator',
        is_admin=True,
        is_active=True
    )
    print(f'Admin user created with id={admin["id"]}')
    return admin
