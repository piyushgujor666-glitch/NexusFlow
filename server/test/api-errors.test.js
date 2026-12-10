import test from 'node:test';
import assert from 'node:assert/strict';
import { createApiErrorHandler } from '../src/api-errors.js';

function createResponse(headersSent = false) {
  return {
    headersSent,
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test('malformed JSON is returned as a stable HTTP 400 response', () => {
  const response = createResponse();
  const handler = createApiErrorHandler({ logger: () => assert.fail('must not log client input errors') });

  handler({ type: 'entity.parse.failed' }, {}, response, assert.fail);

  assert.equal(response.statusCode, 400);
  assert.deepEqual(response.body, { error: 'Invalid JSON request body' });
});

test('oversized JSON is returned as HTTP 413', () => {
  const response = createResponse();
  const handler = createApiErrorHandler({ logger: () => assert.fail('must not log request size errors') });

  handler({ type: 'entity.too.large', status: 413 }, {}, response, assert.fail);

  assert.equal(response.statusCode, 413);
  assert.deepEqual(response.body, { error: 'Request body too large' });
});

test('unknown errors are logged but internal details are not returned', () => {
  const response = createResponse();
  const error = new Error('database password must not be exposed');
  const logged = [];
  const handler = createApiErrorHandler({ logger: (...args) => logged.push(args) });

  handler(error, {}, response, assert.fail);

  assert.equal(response.statusCode, 500);
  assert.deepEqual(response.body, { error: 'Internal server error' });
  assert.equal(JSON.stringify(response.body).includes('password'), false);
  assert.equal(logged.length, 1);
  assert.equal(logged[0][1], error);
});

test('errors are forwarded when response headers have already been sent', () => {
  const response = createResponse(true);
  const error = new Error('late failure');
  let forwarded;
  const handler = createApiErrorHandler({ logger: () => assert.fail('must not log forwarded errors') });

  handler(error, {}, response, nextError => { forwarded = nextError; });

  assert.equal(forwarded, error);
  assert.equal(response.statusCode, null);
  assert.equal(response.body, null);
});
