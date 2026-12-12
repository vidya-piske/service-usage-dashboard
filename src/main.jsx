import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const numberFormat = new Intl.NumberFormat('en-US');
const moneyFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function percent(value) {
  return `${(value * 100).toFixed(2)}%`;
}

function App() {
  const [service, setService] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const query = service ? `?service=${encodeURIComponent(service)}` : '';

    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`/api/dashboard${query}`, { signal: controller.signal });
        if (!response.ok) throw new Error('The service usage data could not be loaded.');
        setDashboard(await response.json());
      } catch (loadError) {
        if (loadError.name !== 'AbortError') setError(loadError.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadDashboard();
    return () => controller.abort();
  }, [service]);

  const services = dashboard?.serviceSummaries ?? [];
  const sortedServices = [...services].sort((a, b) => b.errorRate - a.errorRate || a.service.localeCompare(b.service));

  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">OPERATIONS · 1–30 OCTOBER 2026</p>
          <h1>Service usage</h1>
          <p className="subtitle">A quick read on reliability, demand, and spend.</p>
        </div>
        <label className="filter-label" htmlFor="service-filter">
          Service
          <select id="service-filter" value={service} onChange={(event) => setService(event.target.value)}>
            <option value="">All services</option>
            {services.map((item) => <option key={item.service} value={item.service}>{item.service}</option>)}
          </select>
        </label>
      </header>

      {loading && <p className="status-message" role="status">Loading service usage…</p>}
      {error && <p className="error-message" role="alert">{error} Check that the API is running, then refresh the page.</p>}

      {!loading && !error && dashboard && (
        <>
          <section className="metric-grid" aria-label="Usage summary">
            <article className="metric-card metric-primary">
              <p>Error rate</p>
              <strong>{percent(dashboard.summary.errorRate)}</strong>
              <span>Errors ÷ requests</span>
            </article>
            <article className="metric-card">
              <p>Total requests</p>
              <strong>{numberFormat.format(dashboard.summary.totalRequests)}</strong>
              <span>{service || 'Across all services'}</span>
            </article>
            <article className="metric-card">
              <p>Total cost</p>
              <strong>{moneyFormat.format(dashboard.summary.totalCostUsd)}</strong>
              <span>USD · valid cost entries</span>
            </article>
          </section>

          <section className="table-section">
            <div className="section-heading">
              <div>
                <h2>Service health</h2>
                <p>Highest error rate first · 30-day totals</p>
              </div>
              <span className="service-count">{services.length} services</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Service</th>
                    <th scope="col">Error rate</th>
                    <th scope="col">Requests</th>
                    <th scope="col">Cost</th>
                    <th scope="col">Avg daily p95</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedServices.map((item, index) => (
                    <tr className={index === 0 ? 'highest-error' : ''} key={item.service}>
                      <th scope="row">{item.service}{index === 0 && <span className="attention-tag">Highest</span>}</th>
                      <td className={index === 0 ? 'rate-cell highest-rate' : 'rate-cell'}>{percent(item.errorRate)}</td>
                      <td>{numberFormat.format(item.totalRequests)}</td>
                      <td>{moneyFormat.format(item.totalCostUsd)}</td>
                      <td>{item.averageP95Ms == null ? '—' : `${Math.round(item.averageP95Ms)} ms`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="data-note">
            <span className="note-icon" aria-hidden="true">i</span>
            <p><strong>Data cleaned:</strong> removed one duplicate row, skipped missing latency values in averages, and excluded the negative cost from totals. <strong>Assumption:</strong> reclassified the October 19 “Payments-API” row as “web-gateway” because its usage pattern fits that service and a payments-api row already exists that day.</p>
          </aside>
        </>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
