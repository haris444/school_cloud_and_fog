#!/usr/bin/env python3
"""
Complete seeding script for PMS metrics data.

This script:
1. Creates users via the API
2. Creates teams and adds members
3. Creates projects
4. Creates tasks
5. Directly updates MongoDB timestamps for realistic metrics

Usage:
  # From host (if MongoDB is exposed on localhost:27017):
  python scripts/seed_metrics_data.py

  # Or run inside docker:
  docker-compose exec task-service python /app/seed_metrics_data.py
"""

import requests
import random
from datetime import datetime, timedelta
import time
import os

# Try to import pymongo for direct DB access
try:
    from pymongo import MongoClient
    HAS_PYMONGO = True
except ImportError:
    HAS_PYMONGO = False
    print("Warning: pymongo not installed. Timestamps won't be simulated.")

# Configuration - adjust for docker vs local
API_BASE_URL = os.environ.get("API_BASE_URL", "http://localhost")
MONGO_URI = os.environ.get("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB = os.environ.get("MONGO_DB", "pms_data")

ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "admin123"

# Randomized test data
FIRST_NAMES = ["Alice", "Bob", "Charlie", "Diana", "Eve", "Frank", "Grace", "Henry", "Ivy", "Jack",
               "Kate", "Liam", "Mia", "Noah", "Olivia", "Paul", "Quinn", "Ruby", "Sam", "Tina"]
LAST_NAMES = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
              "Wilson", "Taylor", "Anderson", "Thomas", "Moore", "Martin", "Lee"]

TEAM_DATA = [
    ("Backend Team", "Server-side development and APIs"),
    ("Frontend Team", "User interface and experience"),
    ("DevOps Team", "Infrastructure and deployment"),
    ("QA Team", "Testing and quality assurance"),
    ("Data Team", "Analytics and data engineering"),
]

PROJECT_DATA = [
    ("User Authentication System", "Implement secure login and registration"),
    ("Dashboard Redesign", "Modernize the main dashboard UI"),
    ("API v2 Development", "Build next generation REST API"),
    ("Mobile App", "Native mobile application"),
    ("Performance Optimization", "Improve system performance"),
    ("Security Audit", "Comprehensive security review"),
    ("Documentation Portal", "Developer documentation site"),
    ("Analytics Pipeline", "Real-time data processing"),
    ("Notification System", "Push and email notifications"),
    ("Search Feature", "Full-text search implementation"),
]

TASK_TITLES = [
    "Implement login endpoint", "Add password hashing", "Create JWT middleware",
    "Design login form", "Build registration page", "Add form validation",
    "Write API tests", "Create integration tests", "Set up test database",
    "Optimize SQL queries", "Add database indexes", "Implement caching",
    "Create API docs", "Write user guide", "Update README",
    "Fix mobile layout", "Add responsive styles", "Implement dark mode",
    "Add error handling", "Implement logging", "Set up monitoring",
    "Create CI pipeline", "Configure deployment", "Set up staging env",
    "Review security", "Fix vulnerabilities", "Add rate limiting",
    "Implement search", "Add filters", "Create search UI",
    "Build notifications", "Add email service", "Create templates",
    "Optimize images", "Add lazy loading", "Implement CDN",
    "Create admin panel", "Add user management", "Build reports",
]


class Seeder:
    def __init__(self):
        self.token = None
        self.admin_id = None
        self.users = []
        self.teams = []
        self.projects = []
        self.tasks = []
        self.db = None

    def api_request(self, method, endpoint, **kwargs):
        """Make an API request with error handling."""
        url = f"{API_BASE_URL}{endpoint}"
        headers = kwargs.pop("headers", {})
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"

        try:
            resp = requests.request(method, url, headers=headers, timeout=10, **kwargs)
            return resp
        except requests.RequestException as e:
            print(f"API Error: {e}")
            return None

    def connect_db(self):
        """Connect to MongoDB if available."""
        if not HAS_PYMONGO:
            return None
        try:
            client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
            client.admin.command('ping')
            self.db = client[MONGO_DB]
            print(f"  Connected to MongoDB: {MONGO_URI}")
            return self.db
        except Exception as e:
            print(f"  Could not connect to MongoDB: {e}")
            return None

    def login(self, username, password):
        """Login and get token."""
        resp = self.api_request("POST", "/api/users/login", json={
            "username": username, "password": password
        })
        if resp and resp.status_code == 200:
            data = resp.json()
            return data.get("access_token") or data.get("token")
        return None

    def create_user(self, username, email, password, first_name, last_name):
        """Create a user via signup, then activate."""
        # First, try signup
        resp = self.api_request("POST", "/api/users/signup", json={
            "username": username, "email": email, "password": password,
            "first_name": first_name, "last_name": last_name
        })

        user_id = None
        if resp and resp.status_code in [200, 201]:
            data = resp.json()
            user_id = data.get("user", {}).get("id") or data.get("id")
        elif resp and resp.status_code == 409:
            # Already exists - find the user
            resp2 = self.api_request("GET", "/api/users/")
            if resp2 and resp2.status_code == 200:
                for u in resp2.json():
                    if u.get("username") == username:
                        user_id = u.get("id")
                        break

        if user_id:
            # Activate the user (admin required)
            self.api_request("PUT", f"/api/users/{user_id}/activate")
            return user_id
        return None

    def create_team(self, name, description, leader_id):
        """Create a team."""
        resp = self.api_request("POST", "/api/teams/", json={
            "name": name, "description": description, "leader_id": leader_id
        })
        if resp and resp.status_code in [200, 201]:
            data = resp.json()
            return data.get("id") or data.get("_id")
        if resp and resp.status_code == 409:
            # Already exists - find it
            resp2 = self.api_request("GET", "/api/teams/")
            if resp2 and resp2.status_code == 200:
                for t in resp2.json():
                    if t.get("name") == name:
                        return t.get("id") or t.get("_id")
        return None

    def add_member(self, team_id, user_id, role="MEMBER"):
        """Add member to team."""
        resp = self.api_request("POST", f"/api/teams/{team_id}/members", json={
            "user_id": user_id, "role": role
        })
        return resp and resp.status_code in [200, 201, 400]

    def create_project(self, team_id, name, description):
        """Create a project."""
        resp = self.api_request("POST", f"/api/teams/{team_id}/projects", json={
            "name": name, "description": description
        })
        if resp and resp.status_code in [200, 201]:
            data = resp.json()
            return data.get("id") or data.get("_id")
        return None

    def create_task(self, project_id, title, priority, assignee_id=None, due_date=None):
        """Create a task."""
        payload = {
            "title": title,
            "description": f"Description for: {title}",
            "priority": priority,
            "project_id": project_id
        }
        if assignee_id:
            payload["assignee_id"] = assignee_id
        if due_date:
            payload["due_date"] = due_date.strftime("%Y-%m-%d")

        resp = self.api_request("POST", "/api/tasks/", json=payload)
        if resp and resp.status_code in [200, 201]:
            data = resp.json()
            return data.get("id") or data.get("_id")
        return None

    def simulate_timestamps(self):
        """Update task timestamps directly in MongoDB for realistic metrics."""
        if self.db is None:
            print("  Skipping timestamp simulation (no DB connection)")
            return

        tasks_col = self.db.tasks
        all_tasks = list(tasks_col.find({}))
        now = datetime.utcnow()

        stats = {"TODO": 0, "IN_PROGRESS": 0, "DONE": 0}

        for task in all_tasks:
            task_id = task["_id"]
            rand = random.random()

            if rand < 0.12:
                # TODO - 12%
                tasks_col.update_one({"_id": task_id}, {
                    "$set": {"status": "TODO"},
                    "$unset": {"assigned_at": "", "started_at": "", "completed_at": ""}
                })
                stats["TODO"] += 1

            elif rand < 0.35:
                # IN_PROGRESS - 23%
                days_ago = random.randint(1, 10)
                started_at = now - timedelta(days=days_ago, hours=random.randint(0, 23))
                assigned_at = started_at - timedelta(hours=random.randint(2, 48))

                tasks_col.update_one({"_id": task_id}, {
                    "$set": {
                        "status": "IN_PROGRESS",
                        "assigned_at": assigned_at,
                        "started_at": started_at
                    },
                    "$unset": {"completed_at": ""}
                })
                stats["IN_PROGRESS"] += 1

            else:
                # DONE - 65%
                days_ago = random.randint(0, 60)  # Spread over 60 days for good trend
                completed_at = now - timedelta(days=days_ago, hours=random.randint(0, 23))

                # Active time: 1-72 hours
                active_hours = random.uniform(1, 72)
                started_at = completed_at - timedelta(hours=active_hours)

                # Wait time: 0-48 hours
                wait_hours = random.uniform(0, 48)
                assigned_at = started_at - timedelta(hours=wait_hours)

                created_at = assigned_at - timedelta(hours=random.randint(1, 12))

                tasks_col.update_one({"_id": task_id}, {
                    "$set": {
                        "status": "DONE",
                        "created_at": created_at,
                        "assigned_at": assigned_at,
                        "started_at": started_at,
                        "completed_at": completed_at,
                        "updated_at": completed_at
                    }
                })
                stats["DONE"] += 1

        print(f"  Timestamps simulated: TODO={stats['TODO']}, IN_PROGRESS={stats['IN_PROGRESS']}, DONE={stats['DONE']}")

    def run(self):
        """Main seeding routine."""
        print("=" * 60)
        print("PMS Metrics Data Seeder")
        print("=" * 60)

        # Login
        print("\n[1/7] Logging in as admin...")
        self.token = self.login(ADMIN_USERNAME, ADMIN_PASSWORD)
        if not self.token:
            print("ERROR: Could not login. Are services running?")
            return False

        resp = self.api_request("GET", "/api/users/me")
        if resp and resp.status_code == 200:
            self.admin_id = resp.json().get("id")
        print(f"  Logged in as admin (ID: {self.admin_id})")

        # Connect to DB
        print("\n[2/7] Connecting to MongoDB...")
        self.connect_db()

        # Create users
        print("\n[3/7] Creating users...")
        num_users = random.randint(8, 12)
        for i in range(num_users):
            fn = random.choice(FIRST_NAMES)
            ln = random.choice(LAST_NAMES)
            username = f"{fn.lower()}{random.randint(10, 99)}"
            user_id = self.create_user(username, f"{username}@test.com", "pass123", fn, ln)
            if user_id:
                self.users.append((user_id, username))
                print(f"  + {username} (ID: {user_id})")
        print(f"  Created {len(self.users)} users")

        # Create teams
        print("\n[4/7] Creating teams...")
        for name, desc in TEAM_DATA:
            # Pick leader - admin or random user
            if self.users and random.random() > 0.3:
                leader = random.choice(self.users)[0]
            else:
                leader = self.admin_id
            team_id = self.create_team(name, desc, leader)
            if team_id:
                self.teams.append((team_id, name))
                print(f"  + {name} (ID: {team_id})")

                # Add 2-5 random members
                for uid, uname in random.sample(self.users, min(len(self.users), random.randint(2, 5))):
                    if uid != leader:
                        self.add_member(team_id, uid)
        print(f"  Created {len(self.teams)} teams")

        # Create projects
        print("\n[5/7] Creating projects...")
        project_pool = list(PROJECT_DATA)
        random.shuffle(project_pool)
        for team_id, team_name in self.teams:
            for _ in range(random.randint(1, 3)):
                if not project_pool:
                    project_pool = list(PROJECT_DATA)
                    random.shuffle(project_pool)
                name, desc = project_pool.pop()
                proj_id = self.create_project(team_id, name, desc)
                if proj_id:
                    self.projects.append((proj_id, team_id))
                    print(f"  + {name}")
        print(f"  Created {len(self.projects)} projects")

        # Create tasks
        print("\n[6/7] Creating tasks...")
        task_pool = list(TASK_TITLES)
        for proj_id, team_id in self.projects:
            # Get team members
            resp = self.api_request("GET", f"/api/teams/{team_id}/members")
            members = [m.get("user_id") or m.get("id") for m in (resp.json() if resp else [])]
            if not members:
                members = [self.admin_id]

            for _ in range(random.randint(15, 25)):
                if not task_pool:
                    task_pool = list(TASK_TITLES)
                    random.shuffle(task_pool)

                title = task_pool.pop()
                priority = random.choice(["LOW", "MEDIUM", "MEDIUM", "HIGH"])
                assignee = random.choice(members) if random.random() > 0.15 else None
                due = datetime.now() + timedelta(days=random.randint(-15, 30))

                task_id = self.create_task(proj_id, title, priority, assignee, due)
                if task_id:
                    self.tasks.append(task_id)

        print(f"  Created {len(self.tasks)} tasks")

        # Simulate timestamps
        print("\n[7/7] Simulating task progression timestamps...")
        self.simulate_timestamps()

        # Summary
        print("\n" + "=" * 60)
        print("SEEDING COMPLETE!")
        print(f"  Users:    {len(self.users)}")
        print(f"  Teams:    {len(self.teams)}")
        print(f"  Projects: {len(self.projects)}")
        print(f"  Tasks:    {len(self.tasks)}")
        print("=" * 60)
        print("\nRefresh your dashboard to see the metrics!")

        return True


if __name__ == "__main__":
    seeder = Seeder()
    exit(0 if seeder.run() else 1)
