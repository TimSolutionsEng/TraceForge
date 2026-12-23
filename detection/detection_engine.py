from collections import defaultdict

def detect_failed_logins(events, threshold=3):
    """
    Detect repeated failed login attempts per target host and source IP.

    Events without a hostname are grouped under "unknown" for
    backward compatibility with older tests and event producers.
    """

    failed_attempts = defaultdict(list)

    for event in events:
        if event.get("event_type") != "login_failed":
            continue

        source_ip = event.get("source_ip")

        if not source_ip:
            continue

        hostname = event.get("hostname") or "unknown"

        # A source IP attacking two different hosts is tracked separately.
        detection_key = (hostname, source_ip)
        failed_attempts[detection_key].append(event)

    alerts = []

    for (hostname, source_ip), attempts in failed_attempts.items():
        if len(attempts) >= threshold:
            alert = {
                "alert_type": "brute_force_attempt",
                "hostname": hostname,
                "source_ip": source_ip,
                "failed_attempts": len(attempts),
                "severity": "high",
                "description": (
                    f"Detected {len(attempts)} failed login attempts "
                    f"against host {hostname} from IP address {source_ip}"
                )
            }

            alerts.append(alert)

    return alerts