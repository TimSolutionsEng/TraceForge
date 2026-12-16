# Day 7 — Flask API Development and Testing

## Overview

Today, I extended TraceForge by developing a REST API using Flask. The API makes stored security events and alerts accessible to other applications through HTTP requests.

This is an important step towards connecting TraceForge to a security monitoring dashboard.

## Work Completed

### 1. Created the Flask API

I created `backend/api.py` and initialized a Flask application.

The API uses Flask to handle incoming HTTP requests and return responses in JSON format.

### 2. Implemented API Endpoints

I created two GET endpoints:

- `/api/events` — retrieves stored security events from SQLite.
- `/api/alerts` — retrieves stored security alerts from SQLite.

Both endpoints use existing database retrieval functions and return JSON responses using Flask's `jsonify()`.

### 3. Integrated the API with SQLite

I connected the Flask application to the existing database functions:

- `get_all_events()`
- `get_all_alerts()`

This allows the API to retrieve previously stored security information without duplicating database operations.

### 4. Implemented Automated API Tests

I created `test_api.py` to test the API endpoints using Flask's built-in test client.

The tests verify:

- Successful HTTP responses.
- JSON response formats.
- Correct retrieval of event records.
- Correct retrieval of alert records.

I also used pytest fixtures and temporary SQLite databases to isolate API tests from the actual project database.

## Testing Results

The complete automated test suite was executed using:

`python3 -m pytest -v`

**Result: 30 tests passed.**

Both API endpoints were also tested successfully through a web browser.

## What I Learned

- What APIs are and how applications communicate through them.
- How Flask can be used to develop REST APIs.
- The difference between HTTP GET requests and API responses.
- How JSON is used to exchange data between applications.
- How Flask connects to an existing SQLite database.
- How to test API endpoints using Flask's test client.
- How pytest fixtures and monkeypatching help isolate tests.

## Current Project Status

TraceForge can now collect logs, parse authentication events, detect suspicious login activity, store security events and alerts in SQLite, and expose stored information through a Flask REST API.

**Day 7 completed.**