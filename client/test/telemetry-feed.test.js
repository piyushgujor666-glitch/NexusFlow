import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeTelemetryPoints } from '../src/telemetry-feed.js';

const point = (second, value = second) => ({
  metadata: { sensor: 'turbine-1' },
  value,
  timestamp: new Date(Date.UTC(2026, 11, 15, 0, 0, second)).toISOString()
});

test('accepts both a single live reading and an array payload', () => {
  const first = point(1), second = point(2);
  assert.deepEqual(mergeTelemetryPoints([], first), [first]);
  assert.deepEqual(mergeTelemetryPoints([], [first, second]), [first, second]);
});

test('merges late REST history with live readings in chronological order', () => {
  const live = point(3), old = point(1), middle = point(2);
  assert.deepEqual(mergeTelemetryPoints([live], [old, middle]), [old, middle, live]);
});

test('deduplicates the same reading received from history and Socket.IO', () => {
  const live = point(5, 72);
  const history = { ...live, _id: 'mongo-reading-5' };
  assert.deepEqual(mergeTelemetryPoints([live], [history]), [live]);
});

test('keeps only the newest points within the configured limit', () => {
  const readings = Array.from({ length: 8 }, (_, index) => point(index));
  const result = mergeTelemetryPoints([], readings, 3);
  assert.deepEqual(result, readings.slice(-3));
});

test('filters malformed points and non-finite values', () => {
  const valid = point(1);
  assert.deepEqual(mergeTelemetryPoints([], [null, {}, { value: Infinity }, { value: '42' }, valid]), [valid]);
});

test('does not mutate either input array', () => {
  const current = [point(2)], incoming = [point(1)];
  const currentBefore = current.slice(), incomingBefore = incoming.slice();
  mergeTelemetryPoints(current, incoming);
  assert.deepEqual(current, currentBefore);
  assert.deepEqual(incoming, incomingBefore);
});

test('rejects invalid feed limits', () => {
  assert.throws(() => mergeTelemetryPoints([], [], 0), /positive integer/);
  assert.throws(() => mergeTelemetryPoints([], [], 1.5), /positive integer/);
});
