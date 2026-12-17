import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequestSecurityMiddleware } from '../src/request-security.js';

function harness(req) {
  const headers = {};
  const res = {
    statusCode: 200,
    body: undefined,
    setHeader(name, value) { headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
  let nextCalled = false;
  createRequestSecurityMiddleware()(req, res, () => { nextCalled = true; });
  return { headers, res, nextCalled };
}

const request = (method, path, contentType) => ({
  method, path, headers: contentType === undefined ? {} : { 'content-type': contentType }
});

test('sets baseline security headers on API responses', () => {
  const { headers } = harness(request('GET', '/api/health'));
  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(headers['X-Frame-Options'], 'DENY');
  assert.equal(headers['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.equal(headers['Permissions-Policy'], 'camera=(), microphone=(), geolocation=()');
  assert.equal(headers['Content-Security-Policy'], "default-src 'none'; frame-ancestors 'none'; base-uri 'none'");
  assert.equal(headers['Cache-Control'], 'no-store');
});

test('allows JSON requests with an optional charset', () => {
  const result = harness(request('POST', '/api/telemetry', 'application/json; charset=utf-8'));
  assert.equal(result.nextCalled, true);
  assert.equal(result.res.statusCode, 200);
});

test('rejects a missing content type on protected write routes', () => {
  const result = harness(request('POST', '/api/flow'));
  assert.equal(result.nextCalled, false);
  assert.equal(result.res.statusCode, 415);
  assert.deepEqual(result.res.body, { error: 'Content-Type must be application/json' });
});

test('rejects non-JSON and JSONP content types', () => {
  for (const type of ['text/plain', 'application/jsonp', 'multipart/form-data']) {
    const result = harness(request('POST', '/api/telemetry/batch', type));
    assert.equal(result.res.statusCode, 415);
    assert.equal(result.nextCalled, false);
  }
});

test('does not require JSON for read requests or bodyless simulation controls', () => {
  assert.equal(harness(request('GET', '/api/flow')).nextCalled, true);
  assert.equal(harness(request('POST', '/api/simulation/start')).nextCalled, true);
  assert.equal(harness(request('POST', '/api/simulation/stop')).nextCalled, true);
});

test('matches protected paths exactly and leaves unknown routes to Express', () => {
  const result = harness(request('POST', '/api/telemetry/other', 'text/plain'));
  assert.equal(result.nextCalled, true);
  assert.equal(result.res.statusCode, 200);
});

test('validates configured protected path options', () => {
  assert.throws(() => createRequestSecurityMiddleware({ jsonWritePaths: 'not-an-array' }), TypeError);
  assert.throws(() => createRequestSecurityMiddleware({ jsonWritePaths: ['relative'] }), TypeError);
});
