
import pytest

import database.database as database_module

from backend.api import app
from database.database import init_db, save_events, save_alerts


@pytest.fixture
def client(tmp_path, monkeypatch):

    # Use a temporary database for testing
    monkeypatch.setattr(database_module, "DATA_DIR", tmp_path)
    monkeypatch.setattr(
        database_module, "DB_PATH", tmp_path / "test.db"
    )

    # Create the database tables
    init_db()

    return app.test_client()


def test_get_events(client):

    # Insert a sample event
    save_events([{
        "timestamp": "Nov 18 10:00:00",
        "hostname": "traceforge-lab",
        "process": "sshd",
        "pid": 1001,
        "event_type": "login_failed",
        "username": "admin",
        "source_ip": "192.168.1.20",
        "port": 52216,
        "raw": "Sample failed login event"
    }])

    response = client.get("/api/events")

    assert response.status_code == 200
    assert response.is_json

    data = response.get_json()

    assert len(data) == 1
    assert data[0]["username"] == "admin"
    assert data[0]["source_ip"] == "192.168.1.20"


def test_get_alerts(client):

    # Insert a sample alert
    save_alerts([{
        "alert_type": "brute_force_attempt",
        "source_ip": "192.168.1.20",
        "failed_attempts": 3,
        "severity": "high",
        "description": "Multiple failed login attempts detected"
    }])

    response = client.get("/api/alerts")

    assert response.status_code == 200
    assert response.is_json

    data = response.get_json()

    assert len(data) == 1
    assert data[0]["alert_type"] == "brute_force_attempt"
    assert data[0]["severity"] == "high"
