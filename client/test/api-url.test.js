import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveApiBaseUrl } from '../src/api-url.js';

test('uses localhost API by default during local development', () => {
  assert.equal(resolveApiBaseUrl(undefined, true), 'http://localhost:4000');
});

test('uses same-origin relative requests by default in production', () => {
  assert.equal(resolveApiBaseUrl(undefined, false), '');
});

test('preserves a configured external API URL and removes trailing slashes', () => {
  assert.equal(resolveApiBaseUrl(' https://api.example.com/// ', false), 'https://api.example.com');
});

test('uses local fallback for blank configuration in development', () => {
  assert.equal(resolveApiBaseUrl('   ', true), 'http://localhost:4000');
});

test('uses same-origin fallback for blank configuration in production', () => {
  assert.equal(resolveApiBaseUrl('', false), '');
});
