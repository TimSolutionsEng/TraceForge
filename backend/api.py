
from flask import Flask, jsonify

from database.database import (
    init_db,
    get_all_events,
    get_all_alerts,
)


# Create the Flask application.
app = Flask(__name__)


# Initialize and migrate the database before serving requests.
init_db()


@app.route("/api/events", methods=["GET"])
def get_events():
    events = get_all_events()
    return jsonify(events)


@app.route("/api/alerts", methods=["GET"])
def get_alerts():
    alerts = get_all_alerts()
    return jsonify(alerts)


if __name__ == "__main__":
    app.run(debug=True)
