# TraceForge

### An Educational SIEM-Inspired Security Monitoring Platform

**Collect. Analyse. Detect. Understand.**

TraceForge is an educational Security Information and Event Management (SIEM)-inspired platform developed to explore the engineering principles behind security monitoring systems.

Built using Python, Flask, SQLite and React, TraceForge demonstrates how authentication logs can be collected, parsed, analysed, stored and presented to security analysts through a centralized dashboard.

The project provides practical experience in defensive cybersecurity, software engineering, backend development, database management, API development and frontend engineering.

---

## 1. About the Project

Security Information and Event Management (SIEM) systems help security teams collect and analyse information from different sources to identify suspicious activities and investigate potential threats.

TraceForge explores these concepts through the development of a simplified SIEM-inspired monitoring platform.

Instead of only studying SIEM concepts theoretically, the project implements a practical security monitoring pipeline that processes authentication logs, identifies repeated failed login attempts, generates alerts and presents monitoring information through a web dashboard.

TraceForge is primarily developed for education, experimentation and personal technical growth. It is not intended to replace commercial SIEM platforms.

## 2. Purpose and Motivation

The main motivation behind TraceForge is to develop a deeper understanding of defensive cybersecurity and the software engineering principles behind security monitoring systems.

Through this project, I aim to understand:

- How security logs are collected and processed.
- How raw log messages become structured security events.
- How detection rules identify suspicious behaviour.
- How security events and alerts are stored.
- How backend services expose monitoring information through APIs.
- How security analysts interact with monitoring dashboards.

The project also provides an opportunity to apply Software Engineering concepts through practical implementation, testing, debugging and documentation.

## 3. Project Objectives

The main objectives are to:

- Understand the architecture and fundamental operation of SIEM systems.
- Implement log collection and parsing.
- Develop detection logic for suspicious authentication activity.
- Store security events and alerts in a database.
- Build backend services and REST API endpoints.
- Develop a dashboard for monitoring and investigating security events.
- Apply modular software architecture and separation of concerns.
- Practise software testing, debugging and version control.
- Strengthen practical Python programming and defensive security skills.

## 4. System Architecture

TraceForge uses a modular security monitoring pipeline.

```text
              AUTHENTICATION LOGS
                       |
                       v
                 LOG COLLECTOR
                       |
                       v
                  LOG PARSER
                       |
                       v
               DETECTION ENGINE
                       |
                +------+------+
                |             |
                v             v
          SECURITY EVENTS  SECURITY ALERTS
                |             |
                +------+------+
                       |
                       v
                  SQLITE DB
                       |
                       v
                   FLASK API
                       |
                       v
                REACT DASHBOARD
```

### Component Responsibilities

| Component | Responsibility |
|---|---|
| Log Collector | Reads supported authentication log files. |
| Log Parser | Extracts structured information from raw log messages. |
| Detection Engine | Evaluates events against predefined detection rules. |
| Database | Stores security events and generated alerts. |
| Flask API | Exposes stored monitoring data through HTTP endpoints. |
| React Dashboard | Displays events, alerts and monitoring statistics. |

## 5. Implemented Features

### 5.1 Log Collection

- Reads supported authentication log files.
- Supports processing multiple log files.
- Passes collected records to the parsing component.

### 5.2 Log Parsing

The parser processes supported syslog-style SSH authentication messages and extracts fields including:

- Timestamp.
- Hostname.
- Process name.
- Process ID.
- Username.
- Source IP address.
- Source port.
- Event type.

Raw messages are converted into structured security events.

### 5.3 Detection Engine

TraceForge currently implements detection for repeated failed SSH login attempts.

The detection engine:

- Identifies failed login events.
- Groups activity by hostname and source IP address.
- Uses a configurable threshold, defaulting to three failed attempts.
- Generates high-severity brute-force alerts.
- Skips events without a source IP address when evaluating this detection rule.

The current detection rule is intentionally focused on demonstrating the fundamentals of event correlation and alert generation.

### 5.4 Database Management

TraceForge uses SQLite for local security event and alert storage.

Implemented functionality includes:

- Event and alert tables.
- Database initialization.
- Schema migration to support hostname information.
- SHA-256-based event keys for duplicate prevention.
- Persistent storage of processed events and alerts.

### 5.5 Backend REST API

The Flask backend exposes endpoints for retrieving monitoring information.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/events` | Retrieves stored security events. |
| GET | `/api/alerts` | Retrieves generated security alerts. |

The API runs locally at:

`http://127.0.0.1:5000`

### 5.6 React Security Dashboard

The frontend provides a centralized interface for monitoring security activity.

Implemented dashboard capabilities include:

- Security monitoring overview.
- Event and alert statistics.
- Security event tables.
- Alert monitoring.
- Search and filtering.
- Activity and severity visualizations.
- Data refresh functionality.
- Dark SOC-inspired interface.

---

## 6. Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend application logic |
| Flask | REST API development |
| SQLite | Security event and alert storage |
| React | Dashboard user interface |
| Vite | Frontend development and build tooling |
| JavaScript | Frontend functionality |
| CSS | Dashboard styling |
| pytest | Backend testing |
| ESLint | Frontend code quality |
| Git and GitHub | Version control and project management |

## 7. Project Structure

```text
TraceForge/
│
├── backend/
│   ├── app.py
│   └── api.py
│
├── collector/
│   └── log_collector.py
│
├── parser/
│   └── log_parser.py
│
├── detection/
│   └── detection_engine.py
│
├── database/
│   └── database.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── logs/
├── data/
├── docs/
│
├── test_api.py
├── test_app.py
├── test_collector.py
├── test_database.py
├── test_detection.py
├── test_parser.py
│
├── requirements.txt
├── requirements-dev.txt
└── README.md
```

## 8. Installation and Setup

### Prerequisites

Ensure that the following are installed:

- Python 3.
- Node.js and npm.
- Git.

### Step 1: Clone the Repository

```bash
git clone https://github.com/TimSolutionsEng/TraceForge.git
cd TraceForge
```

### Step 2: Create a Python Virtual Environment

```bash
python3 -m venv .venv
```

Activate the environment:

```bash
source .venv/bin/activate
```

### Step 3: Install Backend Dependencies

Install the application dependencies:

```bash
python3 -m pip install -r requirements.txt
```

Install the development and testing dependencies:

```bash
python3 -m pip install -r requirements-dev.txt
```

### Step 4: Start the Backend API

From the project root:

```bash
python3 -m backend.api
```

The Flask API will run at:

`http://127.0.0.1:5000`

### Step 5: Start the Frontend

Open another terminal window.

Navigate to the frontend directory:

```bash
cd ~/Projects/TraceForge/frontend
```

Install frontend dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

**Important:** The Flask backend and React development server must both be running for the dashboard to retrieve live API data.

---

## 9. Testing and Validation

TraceForge includes automated backend tests covering its main components.

From the project root, run:

```bash
python3 -m pytest -q
```

The tests cover:

- Log collection.
- Log parsing.
- Detection logic.
- Database operations.
- Backend processing.
- REST API endpoints.

### Frontend Validation

Navigate to the frontend directory:

```bash
cd frontend
```

Run ESLint:

```bash
npm run lint
```

Build the production frontend:

```bash
npm run build
```

---

## 10. Project Scope and Limitations

TraceForge is an educational implementation inspired by the architecture and functionality of SIEM platforms.

Its current implementation has a deliberately limited scope.

### Current Limitations

- Supports a focused set of syslog-style SSH authentication messages.
- Implements a limited number of detection rules.
- Uses local SQLite storage rather than a distributed database.
- Provides local API endpoints without production-grade authentication and authorization.
- Does not currently provide enterprise-scale log ingestion or advanced threat intelligence.
- Is intended for controlled learning and experimentation rather than production security monitoring.

These limitations provide opportunities for future development.

## 11. Learning Approach

TraceForge is developed incrementally, with each component studied and implemented as part of the overall system.

The learning approach focuses on understanding:

- What each component does.
- Why it is necessary.
- How it communicates with other components.
- How it is implemented.
- How it can be tested and improved.

The intention is not simply to produce a working application, but to understand the engineering and cybersecurity concepts behind it.

## 12. Expected Learning Outcomes

Through TraceForge, I aim to develop practical experience in:

- SIEM architecture and security event processing.
- Authentication log analysis.
- Basic threat detection and alert generation.
- Defensive cybersecurity operations.
- Python application development.
- Database design and management.
- REST API development.
- React frontend development.
- Software architecture and modular programming.
- Automated testing and debugging.
- Git and collaborative software development practices.

## 13. Project Status

**Project:** TraceForge

**Category:** Software Engineering / Defensive Cybersecurity

**Development Status:** Working educational SIEM-inspired monitoring platform.

**Development Approach:** Incremental, practical and hands-on.

### Future Development

Potential areas for further development include:

- Additional authentication and security log sources.
- More detection rules.
- Improved alert investigation capabilities.
- Enhanced dashboard functionality.
- Integration with a dedicated blue-team home lab.
- Additional security monitoring and analysis features.

These are future development goals, not claims about currently implemented functionality.

## 14. Development Progress

TraceForge development progress is documented incrementally.

- [Day 4 — Database, Log Collection and Parsing](docs/day-04-progress.md)

Additional development documentation is maintained in the `docs/` directory.

---

## Author

**Mukisa Timothy**

Software Engineering Student | Aspiring Blue-Team / SOC Analyst

- GitHub: [TimSolutionsEng](https://github.com/TimSolutionsEng)
- Project Repository: [TraceForge](https://github.com/TimSolutionsEng/TraceForge)

---

*TraceForge is a personal educational project built to explore the engineering behind SIEM systems, strengthen practical software development skills and develop a deeper understanding of defensive cybersecurity.*

**Collect. Analyse. Detect. Understand.**