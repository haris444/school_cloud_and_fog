import os
from flask import Flask, jsonify

app = Flask(__name__)


@app.route('/')
def hello():
    return jsonify({"message": "Hello from Team Service"})


@app.route('/health')
def health():
    db_status = "disconnected"
    db_error = None

    try:
        from pymongo import MongoClient
        client = MongoClient(
            os.environ.get('MONGO_URI', 'mongodb://mongodb:27017'),
            serverSelectionTimeoutMS=5000
        )
        client.admin.command('ping')
        client.close()
        db_status = "connected"
    except Exception as e:
        db_error = str(e)

    status = "ok" if db_status == "connected" else "error"
    response = {
        "status": status,
        "service": "team-service",
        "database": db_status
    }
    if db_error:
        response["error"] = db_error

    return jsonify(response), 200 if status == "ok" else 503
