import test from 'node:test';
import assert from 'node:assert/strict';
import { releaseStages, runReleaseChecks } from './release-checks.js';

const silent = { logger: () => {} };

test('release verification covers both packages and the production frontend build', () => {
  assert.deepEqual(releaseStages().map(stage => stage.args), [
    ['run', 'test:release'],
    ['--prefix', 'server', 'test'],
    ['--prefix', 'client', 'test'],
    ['--prefix', 'client', 'run', 'build']
  ]);
});

test('all successful commands produce a passing summary in order', () => {
  const calls = [];
  const result = runReleaseChecks(args => { calls.push(args); return { status: 0 }; }, silent);
  assert.deepEqual(calls, releaseStages().map(stage => stage.args));
  assert.equal(result.ok, true);
  assert.ok(result.stages.every(stage => stage.ok && stage.exitCode === 0));
});

test('failed test stage makes overall result fail but remaining stages still run', () => {
  let index = 0;
  const result = runReleaseChecks(() => ({ status: ++index === 2 ? 1 : 0 }), silent);
  assert.equal(index, 4);
  assert.equal(result.ok, false);
  assert.deepEqual(result.stages.map(stage => stage.ok), [true, false, true, true]);
  assert.equal(result.stages[1].exitCode, 1);
});

test('spawn errors, missing status and termination signals are failures', () => {
  const results = [
    { status: null, error: new Error('failed to spawn') },
    { status: null, signal: 'SIGTERM' },
    { status: 0, signal: 'SIGTERM' },
    undefined
  ];
  const result = runReleaseChecks(() => results.shift(), silent);
  assert.equal(result.ok, false);
  assert.ok(result.stages.every(stage => !stage.ok));
});

test('thrown runner error is recorded and later checks continue', () => {
  let count = 0;
  const result = runReleaseChecks(() => {
    if (++count === 1) throw new Error('failed');
    return { status: 0 };
  }, silent);
  assert.equal(count, 4);
  assert.equal(result.ok, false);
  assert.deepEqual(result.stages.map(stage => stage.ok), [false, true, true, true]);
  assert.equal(result.stages[0].exitCode, null);
});
