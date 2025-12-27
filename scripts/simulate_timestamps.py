#!/usr/bin/env python3
"""
Directly update MongoDB task timestamps for realistic metrics simulation.

This script connects directly to MongoDB and updates task timestamps
to simulate realistic workflow progression over time.

Run AFTER populate_metrics.py: python scripts/simulate_timestamps.py
"""

from pymongo import MongoClient
from datetime import datetime, timedelta
import random

# Configuration
MONGO_URI = "mongodb://localhost:27017"
MONGO_DB = "pms_data"


def connect_db():
    """Connect to MongoDB."""
    client = MongoClient(MONGO_URI)
    return client[MONGO_DB]


def simulate_timestamps():
    """Update task timestamps to simulate realistic progression."""
    db = connect_db()
    tasks_collection = db.tasks

    # Get all tasks
    tasks = list(tasks_collection.find({}))
    print(f"Found {len(tasks)} tasks to process")

    now = datetime.utcnow()
    stats = {"TODO": 0, "IN_PROGRESS": 0, "DONE": 0}

    for task in tasks:
        task_id = task["_id"]

        # Random state distribution: 15% TODO, 25% IN_PROGRESS, 60% DONE
        rand = random.random()

        if rand < 0.15:
            # Keep as TODO - no timestamps needed
            tasks_collection.update_one(
                {"_id": task_id},
                {"$set": {"status": "TODO"},
                 "$unset": {"assigned_at": "", "started_at": "", "completed_at": ""}}
            )
            stats["TODO"] += 1

        elif rand < 0.40:
            # IN_PROGRESS - has assigned_at and started_at
            days_ago = random.randint(1, 14)
            hours_offset = random.randint(0, 23)
            started_at = now - timedelta(days=days_ago, hours=hours_offset)

            # Assigned 1-48 hours before starting
            wait_hours = random.randint(1, 48)
            assigned_at = started_at - timedelta(hours=wait_hours)

            tasks_collection.update_one(
                {"_id": task_id},
                {"$set": {
                    "status": "IN_PROGRESS",
                    "assigned_at": assigned_at,
                    "started_at": started_at
                },
                 "$unset": {"completed_at": ""}}
            )
            stats["IN_PROGRESS"] += 1
            print(f"  {task_id}: IN_PROGRESS (started {days_ago}d ago)")

        else:
            # DONE - full lifecycle with timestamps
            # Completed 0-45 days ago (spread across time for trend chart)
            days_ago = random.randint(0, 45)
            hours_offset = random.randint(0, 23)
            completed_at = now - timedelta(days=days_ago, hours=hours_offset)

            # Active time: 2 hours to 5 days
            active_hours = random.uniform(2, 120)
            started_at = completed_at - timedelta(hours=active_hours)

            # Wait time: 0 to 72 hours
            wait_hours = random.uniform(0, 72)
            assigned_at = started_at - timedelta(hours=wait_hours)

            # Ensure created_at is before assigned_at
            created_at = assigned_at - timedelta(hours=random.randint(1, 24))

            tasks_collection.update_one(
                {"_id": task_id},
                {"$set": {
                    "status": "DONE",
                    "created_at": created_at,
                    "assigned_at": assigned_at,
                    "started_at": started_at,
                    "completed_at": completed_at,
                    "updated_at": completed_at
                }}
            )
            stats["DONE"] += 1

            cycle_time = (completed_at - assigned_at).total_seconds() / 3600
            active_time = (completed_at - started_at).total_seconds() / 3600
            print(f"  {task_id}: DONE ({days_ago}d ago, cycle: {cycle_time:.1f}h, active: {active_time:.1f}h)")

    print("\n" + "=" * 50)
    print("Timestamp simulation complete!")
    print(f"  TODO: {stats['TODO']}")
    print(f"  IN_PROGRESS: {stats['IN_PROGRESS']}")
    print(f"  DONE: {stats['DONE']}")
    print("=" * 50)


def verify_metrics_data():
    """Verify that metrics data looks correct."""
    db = connect_db()
    tasks_collection = db.tasks

    # Count by status
    pipeline = [
        {"$group": {"_id": "$status", "count": {"$sum": 1}}}
    ]
    status_counts = list(tasks_collection.aggregate(pipeline))
    print("\nTask counts by status:")
    for item in status_counts:
        print(f"  {item['_id']}: {item['count']}")

    # Check completed tasks have timestamps
    done_tasks = list(tasks_collection.find({"status": "DONE"}))
    valid_done = sum(1 for t in done_tasks if t.get("completed_at") and t.get("assigned_at"))
    print(f"\nDONE tasks with valid timestamps: {valid_done}/{len(done_tasks)}")

    # Sample cycle times
    print("\nSample cycle times (hours):")
    for task in done_tasks[:5]:
        if task.get("completed_at") and task.get("assigned_at"):
            cycle = (task["completed_at"] - task["assigned_at"]).total_seconds() / 3600
            active = 0
            if task.get("started_at"):
                active = (task["completed_at"] - task["started_at"]).total_seconds() / 3600
            print(f"  Task {task['_id']}: cycle={cycle:.1f}h, active={active:.1f}h")


def main():
    print("=" * 50)
    print("MongoDB Timestamp Simulator")
    print("=" * 50)

    simulate_timestamps()
    verify_metrics_data()


if __name__ == "__main__":
    main()
