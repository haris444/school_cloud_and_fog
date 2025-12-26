# Project Development Guidelines

Auto-generated from all feature plans. Last updated: 2025-12-26

## Active Technologies
- Python 3.11 + Flask 3.0.0, Flask-JWT-Extended, Werkzeug, psycopg2-binary, python-dotenv (002-user-service)
- PostgreSQL (User, TeamRole tables) (002-user-service)
- Python 3.11 + Flask 3.0.0, Flask-JWT-Extended 4.6.0, PyMongo 4.6.0 (003-team-service)
- MongoDB (teams and projects collections) (003-team-service)
- Python 3.11 + Flask 3.0.0, Flask-JWT-Extended 4.6.0, flask-mongoengine 1.0.0 (003-team-service)
- Python 3.11 + Flask 3.0.0, Flask-JWT-Extended 4.6.0, mongoengine 0.29.1, pymongo 4.10.1 (004-task-service)
- MongoDB (tasks collection, same database as Team Service) (004-task-service)
- Python 3.11 + Flask 3.0.0, flask-mongoengine 1.0.0, PyJWT (existing task-service stack) (005-comment-service)
- MongoDB (same `pms` database as tasks) (005-comment-service)

- Python 3.11 (backend), Node.js 20 LTS (frontend) + Flask (backend), React + Vite (frontend), Nginx (gateway) (001-docker-infrastructure)

## Project Structure

```text
backend/
frontend/
tests/
```

## Commands

cd src; pytest; ruff check .

## Code Style

Python 3.11 (backend), Node.js 20 LTS (frontend): Follow standard conventions

## Recent Changes
- 005-comment-service: Added Python 3.11 + Flask 3.0.0, flask-mongoengine 1.0.0, PyJWT (existing task-service stack)
- 004-task-service: Added Python 3.11 + Flask 3.0.0, Flask-JWT-Extended 4.6.0, mongoengine 0.29.1, pymongo 4.10.1
- 003-team-service: Added Python 3.11 + Flask 3.0.0, Flask-JWT-Extended 4.6.0, flask-mongoengine 1.0.0


<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
