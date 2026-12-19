import test from 'node:test';
import assert from 'node:assert/strict';
import { exampleGraph } from '../src/graph.js';
import { smokeOptions, runDeploymentSmoke } from '../src/deployment-smoke.js';

const options = smokeOptions({});
const audit = { collection: 'telemetry', type: 'timeseries', timeField: 'timestamp',
  metaField: 'metadata', count: 0, sizeBytes: 0, storageBytes: 0, indexBytes: 0 };
const payloads = {
  '/api/health': { ok: true, database: 'connected' },
  '/api/flow': { graph: exampleGraph },
  '/api/telemetry/recent': [],
  '/api/alerts': [],
  '/api/telemetry/audit': audit
};
const json = body => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } });

test('default and production origins are normalized', () => {
  assert.deepEqual(options, { base: 'http://localhost:4000', timeoutMs: 5000 });
  assert.deepEqual(smokeOptions({ API_URL: 'https://example.test/', SMOKE_TIMEOUT_MS: '100' }),
    { base: 'https://example.test', timeoutMs: 100 });
});
test('configuration rejects invalid origins and timeouts', () => {
  for (const API_URL of ['not-a-url', 'ftp://example.test', 'https://u:p@example.test',
    'https://example.test/path', 'https://example.test/?token=private', 'https://example.test/#fragment']) {
    assert.throws(() => smokeOptions({ API_URL }));
  }
  for (const SMOKE_TIMEOUT_MS of ['99', '60001', 'abc', '1.5']) {
    assert.throws(() => smokeOptions({ SMOKE_TIMEOUT_MS }));
  }
});
test('all five checks use GET, deadlines and no redirects', async () => {
  const paths = [];
  const signal = AbortSignal.timeout(5000);
  const result = await runDeploymentSmoke(options, {
    timeoutSignal: ms => { assert.equal(ms, 5000); return signal; },
    request: async (url, init) => {
      const path = new URL(url).pathname;
      paths.push(path);
      assert.equal(init.method, 'GET');
      assert.equal(init.redirect, 'error');
      assert.equal(init.signal, signal);
      assert.equal(init.headers.Accept, 'application/json');
      return json(payloads[path]);
    }
  });
  assert.deepEqual(paths, Object.keys(payloads));
  assert.equal(result.ok, true);
  assert.equal(result.checks.length, 5);
  assert.ok(result.checks.every(check => check.ok));
});
test('frontend HTML and HTTP errors are not accepted as API health', async () => {
  const result = await runDeploymentSmoke(options, { request: async url => {
    const path = new URL(url).pathname;
    if (path === '/api/health') return new Response('<html>Dashboard</html>', { headers: { 'content-type': 'text/html' } });
    if (path === '/api/alerts') return new Response('unavailable', { status: 503 });
    return json(payloads[path]);
  } });
  assert.equal(result.ok, false);
  assert.deepEqual(result.checks.filter(check => !check.ok).map(check => check.reason),
    ['Expected JSON content type', 'HTTP 503']);
});
test('malformed graph and storage audit are reported without exposing payloads', async () => {
  const result = await runDeploymentSmoke(options, { request: async url => {
    const path = new URL(url).pathname;
    if (path === '/api/flow') return json({ graph: { nodes: [], edges: [], secret: 'private' } });
    if (path === '/api/telemetry/audit') return json({ ...audit, type: 'collection' });
    return json(payloads[path]);
  } });
  assert.equal(result.ok, false);
  assert.deepEqual(result.checks.filter(check => !check.ok).map(check => check.path),
    ['/api/flow', '/api/telemetry/audit']);
  assert.ok(!JSON.stringify(result).includes('private'));
});
test('request failures and invalid JSON do not prevent subsequent checks', async () => {
  const result = await runDeploymentSmoke(options, { request: async url => {
    const path = new URL(url).pathname;
    if (path === '/api/health') throw new Error('private connection details');
    if (path === '/api/flow') return new Response('{', { headers: { 'content-type': 'application/json' } });
    return json(payloads[path]);
  } });
  assert.equal(result.ok, false);
  assert.equal(result.checks.length, 5);
  assert.equal(result.checks[0].reason, 'Request failed or timed out');
  assert.equal(result.checks[1].reason, 'Invalid JSON or response contract');
  assert.equal(result.checks[4].ok, true);
  assert.ok(!JSON.stringify(result).includes('private'));
});
test('health, alert and telemetry payloads must match their contracts', async () => {
  const result = await runDeploymentSmoke(options, { request: async url => {
    const path = new URL(url).pathname;
    if (path === '/api/health') return json({ ok: true, database: 'offline' });
    if (path === '/api/telemetry/recent') return json(Array(101).fill({}));
    if (path === '/api/alerts') return json({ alerts: [] });
    return json(payloads[path]);
  } });
  assert.equal(result.ok, false);
  assert.equal(result.checks.filter(check => !check.ok).length, 3);
});
