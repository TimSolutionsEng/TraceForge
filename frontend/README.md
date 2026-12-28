# TraceForge Frontend

### Security Operations Dashboard

The TraceForge frontend is a React-based dashboard designed to display security events and alerts collected by the TraceForge backend.

It provides a central interface for monitoring authentication activity, reviewing detected threats, and exploring security data.

## Features

- Security monitoring overview.
- Event and alert statistics.
- Security event tables.
- Brute-force alert monitoring.
- Search and filtering.
- Activity and severity visualizations.
- Dashboard data refresh.
- Dark SOC-inspired interface.

## Technology Stack

- React
- Vite
- JavaScript
- CSS
- ESLint

## Requirements

- Node.js
- npm
- TraceForge Flask backend

## Installation

From the TraceForge project root:

```bash
cd frontend
npm install
```

## Running the Dashboard

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

**Important:** Start the Flask backend separately from the project root:

```bash
python3 -m backend.api
```

The backend runs at:

`http://127.0.0.1:5000`

The Vite development server proxies API requests to the backend.

## Code Quality and Production Build

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project Structure

```text
frontend/
├── public/
├── src/
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Related Documentation

For the complete project architecture, backend setup, detection logic, database design, and testing instructions, see the main [TraceForge README](../README.md).

## Author

**Mukisa Timothy**

GitHub: [TimSolutionsEng](https://github.com/TimSolutionsEng)

---

*TraceForge — Built for learning and understanding defensive security operations.*