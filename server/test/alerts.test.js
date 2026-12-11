import test from 'node:test';
import assert from 'node:assert/strict';
import { createAlertsHandler } from '../src/alerts.js';

function response() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; }
  };
}

test('returns the latest 30 alerts in newest-first order', async () => {
  const calls = [];
  const expected = [{ at: 3 }, { at: 2 }, { at: 1 }];
  const collection = {
    find(filter) {
      calls.push(['find', filter]);
      return {
        sort(order) {
          calls.push(['sort', order]);
          return {
            limit(count) {
              calls.push(['limit', count]);
              return { async toArray() { return expected; } };
            }
          };
        }
      };
    }
  };
  const res = response();

  await createAlertsHandler({ collection })({}, res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body, expected);
  assert.deepEqual(calls, [
    ['find', {}],
    ['sort', { at: -1 }],
    ['limit', 30]
  ]);
});

test('returns HTTP 503 and logs when the database query fails synchronously', async () => {
  const error = new Error('database offline');
  const logged = [];
  const handler = createAlertsHandler({
    collection: { find() { throw error; } },
    logger: { error(...args) { logged.push(args); } }
  });
  const res = response();

  await handler({}, res);

  assert.equal(res.statusCode, 503);
  assert.deepEqual(res.body, { error: 'Alerts storage unavailable' });
  assert.equal(logged.length, 1);
  assert.equal(logged[0][1], error);
});

test('returns HTTP 503 when MongoDB cursor materialization fails asynchronously', async () => {
  const error = new Error('cursor timeout');
  const handler = createAlertsHandler({
    collection: {
      find() {
        return { sort() { return { limit() {
          return { async toArray() { throw error; } };
        } }; } };
      }
    },
    logger: { error() {} }
  });
  const res = response();

  await handler({}, res);

  assert.equal(res.statusCode, 503);
  assert.deepEqual(res.body, { error: 'Alerts storage unavailable' });
});

test('requires a MongoDB collection dependency', () => {
  assert.throws(() => createAlertsHandler({ collection: null }), /Alerts collection is required/);
  assert.throws(() => createAlertsHandler({ collection: {} }), /Alerts collection is required/);
});
