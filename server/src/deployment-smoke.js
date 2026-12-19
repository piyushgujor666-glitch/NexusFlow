import { validateGraph } from './graph.js';

const checks = [
  ['/api/health', body => body?.ok === true && body.database === 'connected'],
  ['/api/flow', body => { validateGraph(body?.graph); return true; }],
  ['/api/telemetry/recent', body => Array.isArray(body) && body.length <= 100],
  ['/api/alerts', body => Array.isArray(body) && body.length <= 30],
  ['/api/telemetry/audit', body =>
    body?.collection === 'telemetry' && body.type === 'timeseries' &&
    body.timeField === 'timestamp' && body.metaField === 'metadata' &&
    ['count', 'sizeBytes', 'storageBytes', 'indexBytes'].every(key =>
      Number.isFinite(body[key]) && body[key] >= 0)]
];

export function smokeOptions(env = process.env) {
  let url;
  try { url = new URL(env.API_URL ?? 'http://localhost:4000'); }
  catch { throw new Error('API_URL must be a valid HTTP(S) origin'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash) {
    throw new Error('API_URL must be an HTTP(S) origin without credentials, path, query or fragment');
  }
  const timeoutMs = Number(env.SMOKE_TIMEOUT_MS ?? 5000);
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 60000) {
    throw new Error('SMOKE_TIMEOUT_MS must be an integer between 100 and 60000');
  }
  return { base: url.origin, timeoutMs };
}

/** Read-only checks of API contracts; never print returned application data. */
export async function runDeploymentSmoke({ base, timeoutMs }, {
  request = fetch, timeoutSignal = ms => AbortSignal.timeout(ms)
} = {}) {
  const results = [];
  for (const [path, validate] of checks) {
    let response;
    try {
      response = await request(base + path, {
        method: 'GET', headers: { Accept: 'application/json' },
        redirect: 'error', signal: timeoutSignal(timeoutMs)
      });
    } catch {
      results.push({ path, ok: false, reason: 'Request failed or timed out' });
      continue;
    }
    if (!response.ok) {
      results.push({ path, ok: false, reason: 'HTTP ' + response.status });
      continue;
    }
    if (!/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type') ?? '')) {
      results.push({ path, ok: false, reason: 'Expected JSON content type' });
      continue;
    }
    try {
      if (!validate(await response.json())) throw new Error('Invalid payload');
      results.push({ path, ok: true });
    } catch {
      results.push({ path, ok: false, reason: 'Invalid JSON or response contract' });
    }
  }
  return { ok: results.every(result => result.ok), checks: results };
}
