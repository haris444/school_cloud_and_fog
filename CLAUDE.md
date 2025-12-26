# Project Development Guidelines

Auto-generated from all feature plans. Last updated: 2025-12-26

## Active Technologies
- Python 3.11 + Flask 3.0.0, Flask-JWT-Extended, Werkzeug, psycopg2-binary, python-dotenv (002-user-service)
- PostgreSQL (User, TeamRole tables) (002-user-service)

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
- 002-user-service: Added Python 3.11 + Flask 3.0.0, Flask-JWT-Extended, Werkzeug, psycopg2-binary, python-dotenv

- 001-docker-infrastructure: Added Python 3.11 (backend), Node.js 20 LTS (frontend) + Flask (backend), React + Vite (frontend), Nginx (gateway)

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
