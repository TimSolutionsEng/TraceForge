
import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'

const navigation = [
  { id: 'overview', label: 'Overview', icon: '◫' },
  { id: 'alerts', label: 'Security Alerts', icon: '⚑' },
  { id: 'events', label: 'Event Explorer', icon: '▤' },
]

function App() {
  const [page, setPage] = useState('overview')
  const [events, setEvents] = useState([])
  const [alerts, setAlerts] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [eventsResponse, alertsResponse] = await Promise.all([
        fetch('/api/events'),
        fetch('/api/alerts'),
      ])

      if (!eventsResponse.ok || !alertsResponse.ok) {
        throw new Error('The TraceForge API returned an error.')
      }

      const [eventData, alertData] = await Promise.all([
        eventsResponse.json(),
        alertsResponse.json(),
      ])

      if (!Array.isArray(eventData) || !Array.isArray(alertData)) {
        throw new Error('Unexpected data received from the API.')
      }

      setEvents(eventData)
      setAlerts(alertData)
      setLastUpdated(new Date())
    } catch (err) {
      setError(err.message || 'Unable to connect to TraceForge.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function fetchInitialData() {
      try {
        const [eventsResponse, alertsResponse] = await Promise.all([
          fetch('/api/events'),
          fetch('/api/alerts'),
        ])

        if (!eventsResponse.ok || !alertsResponse.ok) {
          throw new Error('The TraceForge API returned an error.')
        }

        const [eventData, alertData] = await Promise.all([
          eventsResponse.json(),
          alertsResponse.json(),
        ])

        if (!Array.isArray(eventData) || !Array.isArray(alertData)) {
          throw new Error('Unexpected data received from the API.')
        }

        if (!cancelled) {
          setEvents(eventData)
          setAlerts(alertData)
          setLastUpdated(new Date())
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to connect to TraceForge.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchInitialData()

    return () => {
      cancelled = true
    }
  }, [])

  const hosts = useMemo(
    () => new Set(events.map(event => event.hostname).filter(Boolean)),
    [events]
  )

  const failedLogins = events.filter(
    event => event.event_type === 'login_failed'
  ).length

  const highAlerts = alerts.filter(
    alert =>
      alert.severity?.toLowerCase() === 'high' ||
      alert.severity?.toLowerCase() === 'critical'
  ).length

  const filteredAlerts = alerts.filter(alert => {
    const text = [
      alert.alert_type,
      alert.hostname,
      alert.source_ip,
      alert.severity,
      alert.description,
    ].join(' ').toLowerCase()

    return text.includes(search.toLowerCase())
  })

  const filteredEvents = events.filter(event => {
    const text = [
      event.timestamp,
      event.hostname,
      event.process,
      event.event_type,
      event.username,
      event.source_ip,
    ].join(' ').toLowerCase()

    return text.includes(search.toLowerCase())
  })

  const eventTypes = useMemo(() => {
    const counts = {}

    events.forEach(event => {
      const type = event.event_type || 'unknown'
      counts[type] = (counts[type] || 0) + 1
    })

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
  }, [events])

  const maxEventCount = Math.max(
    ...eventTypes.map(([, count]) => count),
    1
  )

  const pageTitles = {
    overview: 'Security Overview',
    alerts: 'Security Alerts',
    events: 'Event Explorer',
  }

  function severityClass(severity) {
    return (severity || 'unknown').toLowerCase()
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">T</div>
          <div>
            <h2>TRACEFORGE</h2>
            <span>SECURITY OPERATIONS</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map(item => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? 'active' : ''}`}
              onClick={() => {
                setPage(item.id)
                setSearch('')
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {item.id === 'alerts' && alerts.length > 0 && (
                <span className="nav-count">{alerts.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-card">
            <span className="system-dot" />
            <div>
              <strong>TraceForge Engine</strong>
              <small>Security monitoring</small>
            </div>
          </div>
          <div className="sidebar-footer">
            <span>TRACEFORGE SIEM</span>
            <span>v1.0</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-separator">/</span>
            <strong>{pageTitles[page]}</strong>
          </div>

          <div className="topbar-actions">
            <div className="connection-status">
              <span className={`status-dot ${error ? 'offline' : ''}`} />
              {error
                ? 'API unavailable'
                : loading
                  ? 'Connecting...'
                  : 'API connected'}
            </div>

            <button
              className="refresh-button"
              onClick={loadData}
              disabled={loading}
              title="Refresh dashboard data"
            >
              <span className={loading ? 'spinning' : ''}>↻</span>
              Refresh
            </button>
          </div>
        </header>

        <section className="page-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">SECURITY MONITORING</div>
              <h1>{pageTitles[page]}</h1>
              <p>Monitor, analyse and investigate security activity.</p>
            </div>
            <div className="update-time">
              <span>LAST UPDATED</span>
              <strong>
                {lastUpdated
                  ? lastUpdated.toLocaleTimeString()
                  : 'Not available'}
              </strong>
            </div>
          </div>

          {error && (
            <div className="error-banner">
              <span>⚠</span>
              <div>
                <strong>Unable to load security data</strong>
                <p>{error} Make sure the Flask API is running.</p>
              </div>
              <button onClick={loadData}>Retry</button>
            </div>
          )}

          {page === 'overview' && (
            <>
              <div className="stats-grid">
                <StatCard
                  label="Total Events"
                  value={events.length}
                  icon="▤"
                  color="blue"
                  description="Stored security events"
                />
                <StatCard
                  label="Security Alerts"
                  value={alerts.length}
                  icon="⚑"
                  color="red"
                  description="Detected security incidents"
                />
                <StatCard
                  label="Failed Logins"
                  value={failedLogins}
                  icon="⌁"
                  color="orange"
                  description="Failed login events"
                />
                <StatCard
                  label="Monitored Hosts"
                  value={hosts.size}
                  icon="▣"
                  color="green"
                  description="Hosts seen in collected events"
                />
              </div>

              <div className="dashboard-grid">
                <section className="panel activity-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Event Activity</h3>
                      <p>Distribution of stored security events</p>
                    </div>
                    <span className="panel-icon">▥</span>
                  </div>

                  {eventTypes.length === 0 ? (
                    <EmptyState message="No event activity available yet." />
                  ) : (
                    <div className="activity-chart">
                      {eventTypes.map(([type, count]) => (
                        <div className="chart-row" key={type}>
                          <span className="chart-label">
                            {type.replaceAll('_', ' ')}
                          </span>
                          <div className="chart-track">
                            <div
                              className="chart-fill"
                              style={{
                                width: `${(count / maxEventCount) * 100}%`,
                              }}
                            />
                          </div>
                          <strong>{count}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="chart-note">
                    Based on all currently stored events, not a time-series feed.
                  </div>
                </section>

                <section className="panel alert-summary">
                  <div className="panel-heading">
                    <div>
                      <h3>Alert Summary</h3>
                      <p>Current stored alert severity</p>
                    </div>
                    <span className="panel-icon">◈</span>
                  </div>

                  <div className="severity-total">
                    <strong>{alerts.length}</strong>
                    <span>Total alerts</span>
                  </div>

                  <div className="severity-list">
                    <div>
                      <span className="severity-dot critical" />
                      Critical / High
                      <strong>{highAlerts}</strong>
                    </div>
                    <div>
                      <span className="severity-dot medium" />
                      Medium
                      <strong>
                        {alerts.filter(
                          a => a.severity?.toLowerCase() === 'medium'
                        ).length}
                      </strong>
                    </div>
                    <div>
                      <span className="severity-dot low" />
                      Low
                      <strong>
                        {alerts.filter(
                          a => a.severity?.toLowerCase() === 'low'
                        ).length}
                      </strong>
                    </div>
                  </div>
                </section>
              </div>

              <section className="panel table-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Recent Security Alerts</h3>
                    <p>Latest alerts generated by the detection engine</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => setPage('alerts')}
                  >
                    View all →
                  </button>
                </div>
                <AlertTable
                  alerts={alerts.slice(0, 5)}
                  loading={loading}
                  severityClass={severityClass}
                />
              </section>

              <section className="panel table-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Recent Events</h3>
                    <p>Latest events collected by TraceForge</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => setPage('events')}
                  >
                    Explore events →
                  </button>
                </div>
                <EventTable
                  events={events.slice(0, 5)}
                  loading={loading}
                />
              </section>
            </>
          )}

          {page === 'alerts' && (
            <section className="panel table-panel">
              <div className="panel-heading">
                <div>
                  <h3>All Security Alerts</h3>
                  <p>{filteredAlerts.length} matching alerts</p>
                </div>
              </div>
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search alerts, hosts or IP addresses..."
              />
              <AlertTable
                alerts={filteredAlerts}
                loading={loading}
                severityClass={severityClass}
              />
            </section>
          )}

          {page === 'events' && (
            <section className="panel table-panel">
              <div className="panel-heading">
                <div>
                  <h3>Collected Events</h3>
                  <p>{filteredEvents.length} matching events</p>
                </div>
              </div>
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search events, users, hosts or IP addresses..."
              />
              <EventTable
                events={filteredEvents}
                loading={loading}
              />
            </section>
          )}

          <footer className="page-footer">
            <span>TRACEFORGE SECURITY OPERATIONS</span>
            <span>Built for defensive security monitoring</span>
          </footer>
        </section>
      </main>
    </div>
  )
}

function StatCard({ label, value, icon, color, description }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className={`stat-icon ${color}`}>{icon}</div>
      </div>
      <strong className="stat-value">{value.toLocaleString()}</strong>
      <span className="stat-description">{description}</span>
    </div>
  )
}

function SearchBar({ value, onChange, placeholder }) {
  return (
    <div className="search-container">
      <span>⌕</span>
      <input
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button onClick={() => onChange('')} aria-label="Clear search">
          ×
        </button>
      )}
    </div>
  )
}

function AlertTable({ alerts, loading, severityClass }) {
  if (loading) return <EmptyState message="Loading alerts..." />
  if (!alerts.length) return <EmptyState message="No security alerts found." />

  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>ALERT TYPE</th>
            <th>HOST</th>
            <th>SOURCE IP</th>
            <th>ATTEMPTS</th>
            <th>SEVERITY</th>
          </tr>
        </thead>
        <tbody>
          {alerts.map((alert, index) => (
            <tr key={alert.id ?? `${alert.alert_type}-${alert.source_ip}-${index}`}>
              <td>
                <strong>
                  {(alert.alert_type || 'Unknown').replaceAll('_', ' ')}
                </strong>
                <small className="table-description">
                  {alert.description}
                </small>
              </td>
              <td>{alert.hostname || 'Unknown'}</td>
              <td className="mono">{alert.source_ip || '—'}</td>
              <td>{alert.failed_attempts ?? '—'}</td>
              <td>
                <span className={`severity-badge ${severityClass(alert.severity)}`}>
                  {alert.severity || 'Unknown'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function EventTable({ events, loading }) {
  if (loading) return <EmptyState message="Loading events..." />
  if (!events.length) return <EmptyState message="No security events found." />

  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>TIMESTAMP</th>
            <th>HOST</th>
            <th>EVENT TYPE</th>
            <th>USERNAME</th>
            <th>SOURCE IP</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event, index) => (
            <tr key={event.id ?? `${event.raw}-${index}`}>
              <td className="mono">{event.timestamp || '—'}</td>
              <td>{event.hostname || 'Unknown'}</td>
              <td>
                <span className={`event-type ${event.event_type}`}>
                  {event.event_type || 'Unknown'}
                </span>
              </td>
              <td>{event.username || '—'}</td>
              <td className="mono">{event.source_ip || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function EmptyState({ message }) {
  return <div className="empty-state">{message}</div>
}

export default App
