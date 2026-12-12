import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dataPath = fileURLToPath(new URL('./service-usage.json', import.meta.url));
const rawRows = JSON.parse(readFileSync(dataPath, 'utf8'));

function cleanRow(row) {
  const originalService = row.service.trim();
  const normalizedService = originalService.toLowerCase();
  // Assumption: this outlier is a mislabeled web-gateway row, not a second payment row.
  const isAssumedWebGatewayRow = row.date === '2026-10-19' && originalService === 'Payments-API';

  return {
    ...row,
    // Match service names without regard to capitalization.
    service: isAssumedWebGatewayRow ? 'web-gateway' : normalizedService,
  };
}

function rowKey(row) {
  // Include every field so only a repeated copy of the same record is removed.
  return JSON.stringify([
    row.date,
    row.service,
    row.region,
    row.requests,
    row.errors,
    row.p95_ms,
    row.cost_usd,
  ]);
}

const seen = new Set();
export const usageRows = rawRows
  .map(cleanRow)
  .filter((row) => {
    const key = rowKey(row);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

export function getUsageSummary(rows = usageRows) {
  const totalRequests = rows.reduce((sum, row) => sum + row.requests, 0);
  const totalErrors = rows.reduce((sum, row) => sum + row.errors, 0);
  const costRows = rows.filter((row) => row.cost_usd >= 0);
  const latencyRows = rows.filter((row) => row.p95_ms != null);

  return {
    totalRequests,
    totalErrors,
    errorRate: totalRequests === 0 ? 0 : totalErrors / totalRequests,
    totalCostUsd: costRows.reduce((sum, row) => sum + row.cost_usd, 0),
    averageP95Ms: latencyRows.length === 0
      ? null
      : latencyRows.reduce((sum, row) => sum + row.p95_ms, 0) / latencyRows.length,
  };
}

export const services = [...new Set(usageRows.map((row) => row.service))].sort();
