import os
from flask import Flask, jsonify

app = Flask(__name__)


@app.route('/')
def hello():
    return jsonify({"message": "Hello from User Service"})


@app.route('/health')
def health():
    db_status = "disconnected"
    db_error = None

    try:
        import psycopg2
        conn = psycopg2.connect(
            host=os.environ.get('POSTGRES_HOST', 'postgres'),
            database=os.environ.get('POSTGRES_DB', 'pms_users'),
            user=os.environ.get('POSTGRES_USER', 'pms_user'),
            password=os.environ.get('POSTGRES_PASSWORD', 'pms_password')
        )
        cursor = conn.cursor()
        cursor.execute('SELECT version();')
        cursor.close()
        conn.close()
        db_status = "connected"
    except Exception as e:
        db_error = str(e)

    status = "ok" if db_status == "connected" else "error"
    response = {
        "status": status,
        "service": "user-service",
        "database": db_status
    }
    if db_error:
        response["error"] = db_error

    return jsonify(response), 200 if status == "ok" else 503
