#!/usr/bin/env python3
"""
Populate the PMS database with realistic test data for metrics.

This script creates:
- Users with different roles
- Teams with members
- Projects in teams
- Tasks with various states and timestamps
- Simulated workflow progression over time

Run from project root: python scripts/populate_metrics.py
"""

import requests
import random
from datetime import datetime, timedelta
import time

# Configuration
BASE_URL = "http://localhost"
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "admin123"

# Test data
FIRST_NAMES = ["Alice", "Bob", "Charlie", "Diana", "Eve", "Frank", "Grace", "Henry", "Ivy", "Jack"]
LAST_NAMES = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Wilson", "Taylor"]

TEAM_NAMES = [
    ("Engineering", "Core engineering team building the platform"),
    ("Design", "UI/UX design and user research"),
    ("Marketing", "Growth and marketing initiatives"),
    ("QA", "Quality assurance and testing"),
]

PROJECT_TEMPLATES = [
    ("Website Redesign", "Complete overhaul of the company website"),
    ("Mobile App v2", "Next generation mobile application"),
    ("API Integration", "Third-party API integrations"),
    ("Performance Optimization", "System performance improvements"),
    ("Security Audit", "Comprehensive security review"),
    ("Documentation", "Technical documentation updates"),
    ("Customer Portal", "Self-service customer portal"),
    ("Analytics Dashboard", "Internal analytics and reporting"),
]

TASK_TEMPLATES = [
    "Implement user authentication",
    "Design landing page mockups",
    "Write unit tests for API",
    "Optimize database queries",
    "Create API documentation",
    "Fix responsive layout issues",
    "Add error handling",
    "Implement caching layer",
    "Review security vulnerabilities",
    "Set up CI/CD pipeline",
    "Create user onboarding flow",
    "Implement search functionality",
    "Add pagination to list views",
    "Create admin dashboard",
    "Implement notification system",
    "Add export to CSV feature",
    "Optimize image loading",
    "Implement rate limiting",
    "Add logging and monitoring",
    "Create backup procedures",
    "Design email templates",
    "Implement password reset",
    "Add two-factor authentication",
    "Create API rate limits",
    "Implement webhook system",
]


class PMSPopulator:
    def __init__(self):
        self.token = None
        self.admin_id = None
        self.users = []  # List of (user_id, username, token)
        self.teams = []  # List of (team_id, name)
        self.projects = []  # List of (project_id, team_id, name)
        self.tasks = []  # List of task objects

    def login(self, username, password):
        """Login and get token."""
        resp = requests.post(f"{BASE_URL}/api/users/login", json={
            "username": username,
            "password": password
        })
        if resp.status_code == 200:
            data = resp.json()
            return data.get("access_token") or data.get("token")
        print(f"Login failed for {username}: {resp.status_code} - {resp.text}")
        return None

    def create_user(self, username, email, password, first_name, last_name):
        """Create a new user via registration."""
        resp = requests.post(f"{BASE_URL}/api/users/register", json={
            "username": username,
            "email": email,
            "password": password,
            "first_name": first_name,
            "last_name": last_name
        })
        if resp.status_code in [200, 201]:
            data = resp.json()
            user_id = data.get("user", {}).get("id") or data.get("id")
            print(f"  Created user: {username} (ID: {user_id})")
            return user_id
        elif resp.status_code == 409:
            print(f"  User {username} already exists, fetching...")
            # Try to login to get user info
            token = self.login(username, password)
            if token:
                resp2 = requests.get(f"{BASE_URL}/api/users/me", headers={
                    "Authorization": f"Bearer {token}"
                })
                if resp2.status_code == 200:
                    return resp2.json().get("id")
        print(f"Failed to create user {username}: {resp.status_code} - {resp.text}")
        return None

    def create_team(self, name, description, leader_id):
        """Create a team."""
        resp = requests.post(f"{BASE_URL}/api/teams/",
            headers={"Authorization": f"Bearer {self.token}"},
            json={
                "name": name,
                "description": description,
                "leader_id": leader_id
            }
        )
        if resp.status_code in [200, 201]:
            data = resp.json()
            team_id = data.get("id") or data.get("_id")
            print(f"  Created team: {name} (ID: {team_id})")
            return team_id
        elif resp.status_code == 409:
            print(f"  Team {name} already exists")
            # Try to find existing team
            resp2 = requests.get(f"{BASE_URL}/api/teams/",
                headers={"Authorization": f"Bearer {self.token}"})
            if resp2.status_code == 200:
                teams = resp2.json()
                for t in teams:
                    if t.get("name") == name:
                        return t.get("id") or t.get("_id")
        print(f"Failed to create team {name}: {resp.status_code} - {resp.text}")
        return None

    def add_team_member(self, team_id, user_id, role="MEMBER"):
        """Add a member to a team."""
        resp = requests.post(f"{BASE_URL}/api/teams/{team_id}/members",
            headers={"Authorization": f"Bearer {self.token}"},
            json={
                "user_id": user_id,
                "role": role
            }
        )
        if resp.status_code in [200, 201]:
            print(f"    Added user {user_id} to team {team_id} as {role}")
            return True
        elif resp.status_code == 400 and "already" in resp.text.lower():
            print(f"    User {user_id} already in team {team_id}")
            return True
        print(f"    Failed to add member: {resp.status_code} - {resp.text}")
        return False

    def create_project(self, team_id, name, description):
        """Create a project in a team."""
        resp = requests.post(f"{BASE_URL}/api/teams/{team_id}/projects",
            headers={"Authorization": f"Bearer {self.token}"},
            json={
                "name": name,
                "description": description
            }
        )
        if resp.status_code in [200, 201]:
            data = resp.json()
            project_id = data.get("id") or data.get("_id")
            print(f"    Created project: {name} (ID: {project_id})")
            return project_id
        print(f"    Failed to create project {name}: {resp.status_code} - {resp.text}")
        return None

    def create_task(self, project_id, title, description, priority, assignee_id=None, due_date=None):
        """Create a task."""
        payload = {
            "title": title,
            "description": description,
            "priority": priority,
            "project_id": project_id
        }
        if assignee_id:
            payload["assignee_id"] = assignee_id
        if due_date:
            payload["due_date"] = due_date.isoformat()

        resp = requests.post(f"{BASE_URL}/api/tasks/",
            headers={"Authorization": f"Bearer {self.token}"},
            json=payload
        )
        if resp.status_code in [200, 201]:
            data = resp.json()
            task_id = data.get("id") or data.get("_id")
            return task_id
        print(f"      Failed to create task: {resp.status_code} - {resp.text}")
        return None

    def update_task_status(self, task_id, status):
        """Update task status."""
        resp = requests.put(f"{BASE_URL}/api/tasks/{task_id}",
            headers={"Authorization": f"Bearer {self.token}"},
            json={"status": status}
        )
        return resp.status_code in [200, 201]

    def update_task_timestamps_direct(self, task_id, assigned_at=None, started_at=None, completed_at=None):
        """
        Directly update task timestamps in MongoDB for simulation.
        Uses the internal endpoint or direct DB access.
        """
        # Try internal endpoint first
        payload = {}
        if assigned_at:
            payload["assigned_at"] = assigned_at.isoformat()
        if started_at:
            payload["started_at"] = started_at.isoformat()
        if completed_at:
            payload["completed_at"] = completed_at.isoformat()
            payload["status"] = "DONE"
        elif started_at:
            payload["status"] = "IN_PROGRESS"

        resp = requests.put(f"{BASE_URL}/api/tasks/{task_id}",
            headers={"Authorization": f"Bearer {self.token}"},
            json=payload
        )
        return resp.status_code in [200, 201]

    def run(self):
        """Main population routine."""
        print("=" * 60)
        print("PMS Database Populator")
        print("=" * 60)

        # Step 1: Login as admin
        print("\n[1/6] Logging in as admin...")
        self.token = self.login(ADMIN_USERNAME, ADMIN_PASSWORD)
        if not self.token:
            print("ERROR: Could not login as admin. Make sure the services are running.")
            return False

        # Get admin user ID
        resp = requests.get(f"{BASE_URL}/api/users/me",
            headers={"Authorization": f"Bearer {self.token}"})
        if resp.status_code == 200:
            self.admin_id = resp.json().get("id")
            print(f"  Admin ID: {self.admin_id}")

        # Step 2: Create users
        print("\n[2/6] Creating users...")
        for i in range(8):
            first_name = FIRST_NAMES[i]
            last_name = random.choice(LAST_NAMES)
            username = f"{first_name.lower()}{random.randint(1, 99)}"
            email = f"{username}@example.com"
            password = "password123"

            user_id = self.create_user(username, email, password, first_name, last_name)
            if user_id:
                token = self.login(username, password)
                self.users.append((user_id, username, token))

        print(f"  Total users created: {len(self.users)}")

        # Step 3: Create teams
        print("\n[3/6] Creating teams...")
        for name, description in TEAM_NAMES:
            # Pick a random user as leader (or admin)
            leader_id = self.admin_id
            if self.users and random.random() > 0.3:
                leader_id = random.choice(self.users)[0]

            team_id = self.create_team(name, description, leader_id)
            if team_id:
                self.teams.append((team_id, name))

                # Add random members to team
                members_to_add = random.sample(self.users, min(len(self.users), random.randint(2, 5)))
                for user_id, username, _ in members_to_add:
                    if user_id != leader_id:
                        self.add_team_member(team_id, user_id)

        print(f"  Total teams created: {len(self.teams)}")

        # Step 4: Create projects
        print("\n[4/6] Creating projects...")
        project_templates_copy = list(PROJECT_TEMPLATES)
        random.shuffle(project_templates_copy)

        for team_id, team_name in self.teams:
            # 1-3 projects per team
            num_projects = random.randint(1, 3)
            for _ in range(num_projects):
                if not project_templates_copy:
                    project_templates_copy = list(PROJECT_TEMPLATES)
                    random.shuffle(project_templates_copy)

                name, description = project_templates_copy.pop()
                project_id = self.create_project(team_id, name, description)
                if project_id:
                    self.projects.append((project_id, team_id, name))

        print(f"  Total projects created: {len(self.projects)}")

        # Step 5: Create tasks with various states
        print("\n[5/6] Creating tasks...")
        task_templates_copy = list(TASK_TEMPLATES)

        for project_id, team_id, project_name in self.projects:
            # 3-8 tasks per project
            num_tasks = random.randint(3, 8)

            # Get team members for assignment
            resp = requests.get(f"{BASE_URL}/api/teams/{team_id}/members",
                headers={"Authorization": f"Bearer {self.token}"})
            team_members = []
            if resp.status_code == 200:
                team_members = [m.get("user_id") or m.get("id") for m in resp.json()]

            if not team_members:
                team_members = [self.admin_id]

            for i in range(num_tasks):
                if not task_templates_copy:
                    task_templates_copy = list(TASK_TEMPLATES)
                    random.shuffle(task_templates_copy)

                title = task_templates_copy.pop()
                description = f"Task for {project_name}: {title}"
                priority = random.choice(["LOW", "MEDIUM", "HIGH"])

                # Random assignee
                assignee_id = random.choice(team_members) if random.random() > 0.2 else None

                # Random due date (past, near future, or far future)
                due_offset = random.randint(-10, 30)
                due_date = datetime.now() + timedelta(days=due_offset)

                task_id = self.create_task(project_id, title, description, priority, assignee_id, due_date)
                if task_id:
                    self.tasks.append({
                        "id": task_id,
                        "project_id": project_id,
                        "assignee_id": assignee_id,
                        "priority": priority
                    })

        print(f"  Total tasks created: {len(self.tasks)}")

        # Step 6: Simulate task progression over time
        print("\n[6/6] Simulating task progression...")
        self.simulate_task_progression()

        print("\n" + "=" * 60)
        print("Population complete!")
        print(f"  Users: {len(self.users)}")
        print(f"  Teams: {len(self.teams)}")
        print(f"  Projects: {len(self.projects)}")
        print(f"  Tasks: {len(self.tasks)}")
        print("=" * 60)

        return True

    def simulate_task_progression(self):
        """Simulate tasks moving through states over time."""
        now = datetime.now()

        for task in self.tasks:
            task_id = task["id"]

            # Random state distribution:
            # 20% TODO, 25% IN_PROGRESS, 55% DONE
            rand = random.random()

            if rand < 0.20:
                # Keep as TODO
                print(f"    Task {task_id}: TODO")
                continue

            elif rand < 0.45:
                # IN_PROGRESS
                # Started sometime in the past 1-14 days
                days_ago = random.randint(1, 14)
                hours_offset = random.randint(0, 23)
                started_at = now - timedelta(days=days_ago, hours=hours_offset)
                assigned_at = started_at - timedelta(hours=random.randint(1, 48))

                self.update_task_status(task_id, "IN_PROGRESS")
                print(f"    Task {task_id}: IN_PROGRESS (started {days_ago}d ago)")

            else:
                # DONE - simulate full lifecycle
                # Completed sometime in the past 1-30 days
                days_ago = random.randint(0, 30)
                hours_offset = random.randint(0, 23)
                completed_at = now - timedelta(days=days_ago, hours=hours_offset)

                # Started 1-5 days before completion (active time)
                active_days = random.uniform(0.1, 5)
                started_at = completed_at - timedelta(days=active_days)

                # Assigned 0-3 days before starting (wait time)
                wait_days = random.uniform(0, 3)
                assigned_at = started_at - timedelta(days=wait_days)

                # Update to DONE
                self.update_task_status(task_id, "IN_PROGRESS")
                time.sleep(0.1)  # Small delay to ensure order
                self.update_task_status(task_id, "DONE")

                print(f"    Task {task_id}: DONE (completed {days_ago}d ago, cycle: {active_days + wait_days:.1f}d)")


def main():
    populator = PMSPopulator()
    success = populator.run()
    return 0 if success else 1


if __name__ == "__main__":
    exit(main())
