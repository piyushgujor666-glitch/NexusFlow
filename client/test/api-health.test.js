import test from 'node:test';
import assert from 'node:assert/strict';
import { checkApiHealth } from '../src/api-health.js';

const healthyResponse = () => ({
  ok: true,
  async json() {
    return { ok: true, database: 'connected' };
  }
});

test('reports healthy only when API and database confirm connectivity', async () => {
  const result = await checkApiHealth('https://nexusflow.example', async () => healthyResponse());
  assert.equal(result, true);
});

test('requests the health endpoint and forwards the abort signal', async () => {
  const controller = new AbortController();
  let request;
  await checkApiHealth('', async (url, options) => {
    request = { url, options };
    return healthyResponse();
  }, controller.signal);

  assert.equal(request.url, '/api/health');
  assert.equal(request.options.signal, controller.signal);
});

test('reports unhealthy for non-success HTTP responses', async () => {
  const result = await checkApiHealth('', async () => ({ ok: false, async json() { return { ok: true, database: 'connected' }; } }));
  assert.equal(result, false);
});

test('reports unhealthy when the backend reports a failed database ping', async () => {
  const result = await checkApiHealth('', async () => ({ ok: true, async json() { return { ok: false }; } }));
  assert.equal(result, false);
});

test('reports unhealthy for an incomplete health payload', async () => {
  const result = await checkApiHealth('', async () => ({ ok: true, async json() { return { ok: true, database: 'disconnected' }; } }));
  assert.equal(result, false);
});

test('reports unhealthy for network and invalid JSON errors', async () => {
  assert.equal(await checkApiHealth('', async () => { throw new Error('network down'); }), false);
  assert.equal(await checkApiHealth('', async () => ({ ok: true, async json() { throw new Error('invalid JSON'); } })), false);
});
