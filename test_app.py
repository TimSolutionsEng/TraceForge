
import database.database as database_module

from backend.app import process_logs, process_log_files


def test_process_logs_end_to_end(tmp_path, monkeypatch):
    # Use a temporary database so we don't affect the real one.
    monkeypatch.setattr(database_module, "DATA_DIR", tmp_path)
    monkeypatch.setattr(
        database_module, "DB_PATH", tmp_path / "test.db"
    )

    log_file = tmp_path / "sample_auth.log"

    log_file.write_text(
        "Nov 18 10:00:00 traceforge-lab sshd[1001]: "
        "Failed password for admin from 192.168.1.20 port 52216 ssh2\n"
        "Nov 18 10:01:00 traceforge-lab sshd[1002]: "
        "Failed password for root from 192.168.1.20 port 52218 ssh2\n"
        "Nov 18 10:02:00 traceforge-lab sshd[1003]: "
        "Failed password for test from 192.168.1.20 port 52220 ssh2\n"
    )

    results = process_logs(log_file)

    assert results["total_logs"] == 3
    assert results["parsed_events"] == 3
    assert results["inserted_events"] == 3

    assert len(results["alerts"]) == 1
    assert results["alerts"][0]["source_ip"] == "192.168.1.20"
    assert results["alerts"][0]["failed_attempts"] == 3
    assert results["inserted_alerts"] == 1

    # Run again to test duplicate protection.
    second_run = process_logs(log_file)

    assert second_run["inserted_events"] == 0
    assert second_run["inserted_alerts"] == 0
    assert len(second_run["alerts"]) == 1

    connection = database_module.get_connection()

    saved_alerts = connection.execute("""
        SELECT alert_type, source_ip, failed_attempts, severity
        FROM alerts
    """).fetchall()

    connection.close()

    assert len(saved_alerts) == 1
    assert saved_alerts[0] == (
        "brute_force_attempt",
        "192.168.1.20",
        3,
        "high"
    )


def test_process_multiple_log_files(tmp_path, monkeypatch):
    # Use a separate temporary database.
    monkeypatch.setattr(database_module, "DATA_DIR", tmp_path)
    monkeypatch.setattr(
        database_module,
        "DB_PATH",
        tmp_path / "multiple_sources.db"
    )

    # First source: two failed SSH attempts.
    ubuntu_log = tmp_path / "ubuntu_auth.log"

    ubuntu_log.write_text(
        "Nov 18 11:00:00 ubuntu-lab sshd[2001]: "
        "Failed password for admin from 10.0.0.50 port 52216 ssh2\n"
        "Nov 18 11:01:00 ubuntu-lab sshd[2002]: "
        "Failed password for root from 10.0.0.50 port 52218 ssh2\n"
    )

    # Second source: one failed SSH attempt.
    kali_log = tmp_path / "kali_auth.log"

    kali_log.write_text(
        "Nov 18 11:02:00 ubuntu-lab sshd[3001]: "
        "Failed password for test from 10.0.0.50 port 52220 ssh2\n"
    )

    # Process both files together.
    results = process_log_files([ubuntu_log, kali_log])

    assert results["total_sources"] == 2
    assert len(results["sources"]) == 2

    assert results["sources"][0]["total_logs"] == 2
    assert results["sources"][0]["parsed_events"] == 2

    assert results["sources"][1]["total_logs"] == 1
    assert results["sources"][1]["parsed_events"] == 1

    assert results["total_logs"] == 3
    assert results["parsed_events"] == 3
    assert results["inserted_events"] == 3

    # Three attempts across both files should trigger one alert.
    assert len(results["alerts"]) == 1
    assert results["alerts"][0]["source_ip"] == "10.0.0.50"
    assert results["alerts"][0]["failed_attempts"] == 3
    assert results["inserted_alerts"] == 1

    # Verify duplicate protection.
    second_run = process_log_files([ubuntu_log, kali_log])

    assert second_run["inserted_events"] == 0
    assert second_run["inserted_alerts"] == 0
