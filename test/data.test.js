import assert from 'node:assert/strict';
import test from 'node:test';
import { getUsageSummary, usageRows } from '../data.js';

test('counts the repeated October 12 payments row once', () => {
  const rows = usageRows.filter(
    (row) => row.date === '2026-10-12' && row.service === 'payments-api',
  );

  assert.equal(rows.length, 1);
});

test('leaves missing latency out of averages and negative cost out of totals', () => {
  const summary = getUsageSummary([
    { requests: 10, errors: 1, cost_usd: 12, p95_ms: 200 },
    { requests: 20, errors: 2, cost_usd: -7, p95_ms: null },
    { requests: 30, errors: 3, cost_usd: 8, p95_ms: 400 },
  ]);

  assert.equal(summary.totalCostUsd, 20);
  assert.equal(summary.averageP95Ms, 300);
});

test('counts the October 19 outlier row as web-gateway', () => {
  const dayRows = usageRows.filter((row) => row.date === '2026-10-19');
  const webGateway = dayRows.filter((row) => row.service === 'web-gateway');
  const payments = dayRows.filter((row) => row.service === 'payments-api');

  assert.equal(webGateway.length, 1);
  assert.equal(webGateway[0].requests, 588035);
  assert.equal(payments.length, 1);
});
