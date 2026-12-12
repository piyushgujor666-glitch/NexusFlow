import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeAlerts } from '../src/alert-feed.js';

const alert = (id, second) => ({ id, message: 'Threshold triggered', at: new Date(Date.UTC(2026, 11, 12, 0, 0, second)).toISOString() });

test('merges history with live alerts in newest-first order', () => {
  const live = alert('live', 3), older = alert('older', 1), middle = alert('middle', 2);
  assert.deepEqual(mergeAlerts([live], [older, middle]), [live, middle, older]);
});

test('deduplicates socket id against MongoDB _id and preserves live data', () => {
  const live = alert('same', 2);
  const history = { _id: 'same', at: live.at, message: 'Older copy' };
  assert.deepEqual(mergeAlerts([live], [history]), [live]);
});

test('rejects malformed events and retains valid state on an error response', () => {
  const existing = alert('a', 1);
  assert.deepEqual(mergeAlerts([existing], { error: 'Storage unavailable' }), [existing]);
  assert.deepEqual(mergeAlerts([existing], [null, {}, { ...existing, at: 'invalid' }, { ...existing, message: 42 }]), [existing]);
});

test('bounds the feed to the newest thirty alerts without mutating inputs', () => {
  const history = Array.from({ length: 40 }, (_, i) => alert(String(i), i));
  const before = history.slice();
  const result = mergeAlerts([], history);
  assert.equal(result.length, 30);
  assert.equal(result[0].id, '39');
  assert.equal(result[29].id, '10');
  assert.deepEqual(history, before);
});
