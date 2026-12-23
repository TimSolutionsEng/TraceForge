
from pathlib import Path

from collector.log_collector import collect_logs
from parser.log_parser import parse_log
from detection.detection_engine import detect_failed_logins
from database.database import init_db, save_events, save_alerts


PROJECT_ROOT = Path(__file__).resolve().parent.parent

DEFAULT_LOG_FILE = PROJECT_ROOT / "logs" / "sample_auth.log"


def process_log_files(log_files, threshold=3):
    """
    Process multiple log files through the TraceForge pipeline.

    Each file is collected separately, while parsed events are
    combined for detection and database storage.
    """

    all_events = []
    source_results = []
    total_logs = 0

    # Step 1: Collect and parse each source.
    for log_file in log_files:
        raw_logs = collect_logs(log_file)

        source_events = []

        for log in raw_logs:
            event = parse_log(log)

            if event:
                source_events.append(event)

        total_logs += len(raw_logs)
        all_events.extend(source_events)

        source_results.append({
            "source": str(log_file),
            "total_logs": len(raw_logs),
            "parsed_events": len(source_events),
        })

    # Step 2: Detect suspicious activity across collected events.
    alerts = detect_failed_logins(
        all_events,
        threshold=threshold,
    )

    # Step 3: Initialize the database.
    init_db()

    # Step 4: Persist events and alerts.
    inserted_events = save_events(all_events)
    inserted_alerts = save_alerts(alerts)

    # Step 5: Return the combined processing report.
    return {
        "total_sources": len(source_results),
        "sources": source_results,
        "total_logs": total_logs,
        "parsed_events": len(all_events),
        "inserted_events": inserted_events,
        "alerts": alerts,
        "inserted_alerts": inserted_alerts,
    }


def process_logs(log_file):
    """
    Backward-compatible single-file processing function.
    """

    return process_log_files([log_file])


def main():
    results = process_logs(DEFAULT_LOG_FILE)

    print("\n========== TRACEFORGE REPORT ==========")
    print(f"Sources processed: {results['total_sources']}")
    print(f"Raw logs collected: {results['total_logs']}")
    print(f"Events parsed: {results['parsed_events']}")
    print(f"Events saved: {results['inserted_events']}")
    print(f"Alerts saved: {results['inserted_alerts']}")
    print(f"Alerts detected: {len(results['alerts'])}")

    if results["alerts"]:
        print("\nSUSPICIOUS ACTIVITY:")

        for alert in results["alerts"]:
            print(f"\nAlert: {alert['alert_type']}")
            print(f"Source IP: {alert['source_ip']}")
            print(f"Failed attempts: {alert['failed_attempts']}")
            print(f"Severity: {alert['severity']}")
            print(f"Description: {alert['description']}")

    else:
        print("\nNo suspicious activity detected.")

    print("=======================================\n")


if __name__ == "__main__":
    main()
