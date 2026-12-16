import test from 'node:test';
import assert from 'node:assert/strict';
import { createTelemetryBuffer } from '../src/telemetry-buffer.js';

const point = n => ({ metadata: { sensor: 'turbine-1' }, value: n,
  timestamp: new Date(n * 1000).toISOString() });
function harness(options = {}) {
  const jobs = new Map(), batches = [];
  let id = 0;
  const buffer = createTelemetryBuffer(batch => batches.push(batch), {
    schedule(fn, delay) { assert.equal(delay, 100); jobs.set(++id, fn); return id; },
    cancel(key) { jobs.delete(key); }, ...options
  });
  function tick() {
    for (const [key, fn] of [...jobs]) { jobs.delete(key); fn(); }
  }
  return { buffer, jobs, batches, tick };
}

test('coalesces many events into one scheduled update', () => {
  const h = harness();
  for (let i = 0; i < 20; i++) h.buffer.push(point(i));
  assert.equal(h.jobs.size, 1);
  assert.equal(h.batches.length, 0);
  h.tick();
  assert.deepEqual(h.batches, [Array.from({ length: 20 }, (_, i) => point(i))]);
});

test('bounds pending points and preserves chronological order', () => {
  const h = harness({ limit: 3 });
  h.buffer.push([point(4), point(2), point(3)]);
  h.buffer.push([point(1), point(5), point(4)]);
  h.tick();
  assert.deepEqual(h.batches, [[point(3), point(4), point(5)]]);
});

test('ignores invalid payloads without scheduling work', () => {
  const h = harness();
  h.buffer.push([null, {}, { value: Infinity }]);
  assert.equal(h.jobs.size, 0);
  assert.deepEqual(h.batches, []);
});

test('schedules a fresh batch after a flush', () => {
  const h = harness();
  h.buffer.push(point(1)); h.tick();
  h.buffer.push(point(2)); h.tick();
  assert.deepEqual(h.batches, [[point(1)], [point(2)]]);
});

test('disposal cancels pending updates and ignores future events', () => {
  const h = harness();
  h.buffer.push(point(1));
  const late = [...h.jobs.values()][0];
  h.buffer.dispose(); h.buffer.dispose();
  late(); h.buffer.push(point(2)); h.tick();
  assert.equal(h.jobs.size, 0);
  assert.deepEqual(h.batches, []);
});

test('rejects invalid options and callbacks', () => {
  assert.throws(() => createTelemetryBuffer(null), TypeError);
  assert.throws(() => harness({ limit: 0 }), RangeError);
  assert.throws(() => harness({ delay: -1 }), RangeError);
});
