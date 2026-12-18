import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { createRequestMonitor } from '../src/request-monitor.js';

function setup({ threshold = 500, route = '/api/telemetry', method = 'POST' } = {}) {
  let time = 1000;
  const entries = [];
  const req = { method, route: route === null ? undefined : { path: route },
    originalUrl: '/api/telemetry?token=secret', body: { secret: 'private' } };
  const res = new EventEmitter();
  res.statusCode = 200;
  res.writableFinished = false;
  let nextCalls = 0;
  createRequestMonitor({ slowThresholdMs: threshold, clock: () => time,
    logger: entry => entries.push(entry) })(req, res, () => nextCalls++);
  assert.equal(nextCalls, 1);
  return { req, res, entries, advance: ms => { time += ms; } };
}

test('fast successful and client-error responses are not logged', () => {
  for (const status of [200, 400, 415]) {
    const { res, entries, advance } = setup();
    advance(10);
    res.statusCode = status;
    res.writableFinished = true;
    res.emit('finish');
    res.emit('close');
    assert.deepEqual(entries, []);
    assert.equal(res.listenerCount('close'), 0);
  }
});

test('slow response logs duration and registered route without request data', () => {
  const { res, entries, advance } = setup({ route: '/api/sensors/:id' });
  advance(501.234);
  res.statusCode = 201;
  res.writableFinished = true;
  res.emit('finish');
  res.emit('close');
  assert.deepEqual(entries, [{ event: 'http_request', method: 'POST',
    route: '/api/sensors/:id', status: 201, durationMs: 501.23, reasons: ['slow'] }]);
});

test('quick server failure is logged', () => {
  const { res, entries, advance } = setup({ route: null });
  advance(3);
  res.statusCode = 503;
  res.writableFinished = true;
  res.emit('finish');
  assert.deepEqual(entries[0], { event: 'http_request', method: 'POST',
    route: 'unmatched', status: 503, durationMs: 3, reasons: ['server_error'] });
});

test('slow server failure includes both reasons in a single entry', () => {
  const { res, entries, advance } = setup();
  advance(500);
  res.statusCode = 500;
  res.writableFinished = true;
  res.emit('finish');
  res.emit('close');
  assert.equal(entries.length, 1);
  assert.deepEqual(entries[0].reasons, ['server_error', 'slow']);
});

test('interrupted response is logged once without claiming a completed status', () => {
  const { res, entries, advance } = setup();
  advance(20);
  res.emit('close');
  res.emit('finish');
  assert.equal(entries.length, 1);
  assert.equal(entries[0].status, null);
  assert.deepEqual(entries[0].reasons, ['interrupted']);
  assert.equal(res.listenerCount('finish'), 0);
});

test('close after a completed response reports its status without interruption', () => {
  const { res, entries, advance } = setup({ threshold: 10 });
  advance(20);
  res.statusCode = 204;
  res.writableFinished = true;
  res.emit('close');
  res.emit('finish');
  assert.equal(entries.length, 1);
  assert.equal(entries[0].status, 204);
  assert.deepEqual(entries[0].reasons, ['slow']);
});

test('invalid threshold is rejected', () => {
  for (const value of [-1, Infinity, NaN, '500']) {
    assert.throws(() => createRequestMonitor({ slowThresholdMs: value }), TypeError);
  }
});
