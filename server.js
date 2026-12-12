import express from 'express';
import { fileURLToPath } from 'node:url';
import { getUsageSummary, services, usageRows } from './data.js';

const app = express();
const port = Number(process.env.PORT) || 3000;
const webDirectory = fileURLToPath(new URL('./dist/', import.meta.url));

function getServiceSummaries() {
  return services.map((service) => {
    const rows = usageRows.filter((row) => row.service === service);
    return { service, ...getUsageSummary(rows) };
  }).sort((a, b) => b.errorRate - a.errorRate || a.service.localeCompare(b.service));
}

app.get('/api/services', (_req, res) => {
  res.json(services);
});

app.get('/api/usage', (req, res) => {
  const requestedService = typeof req.query.service === 'string'
    ? req.query.service.trim().toLowerCase()
    : '';

  if (requestedService && !services.includes(requestedService)) {
    return res.status(400).json({ error: `Unknown service: ${requestedService}` });
  }

  const rows = requestedService
    ? usageRows.filter((row) => row.service === requestedService)
    : usageRows;

  return res.json({
    rows,
    summary: getUsageSummary(rows),
  });
});

app.get('/api/dashboard', (req, res) => {
  const requestedService = typeof req.query.service === 'string'
    ? req.query.service.trim().toLowerCase()
    : '';

  if (requestedService && !services.includes(requestedService)) {
    return res.status(400).json({ error: `Unknown service: ${requestedService}` });
  }

  const rows = requestedService
    ? usageRows.filter((row) => row.service === requestedService)
    : usageRows;

  return res.json({
    summary: getUsageSummary(rows),
    serviceSummaries: getServiceSummaries(),
  });
});

app.use(express.static(webDirectory));
app.get('*splat', (_req, res) => {
  res.sendFile('index.html', { root: webDirectory });
});

app.listen(port, () => {
  console.log(`Service usage API listening on http://localhost:${port}`);
});
