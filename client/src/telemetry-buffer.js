import { mergeTelemetryPoints } from './telemetry-feed.js';

/** Coalesce socket events into bounded batches before updating React state. */
export function createTelemetryBuffer(onFlush, { delay = 100, limit = 70,
  schedule = setTimeout, cancel = clearTimeout } = {}) {
  if (typeof onFlush !== 'function') throw new TypeError('Flush callback required');
  if (!Number.isSafeInteger(limit) || limit < 1 || !Number.isFinite(delay) || delay < 0) {
    throw new RangeError('Invalid telemetry buffer options');
  }
  let pending = [], timer = null, closed = false;
  function flush() {
    timer = null;
    if (closed) return;
    const batch = pending;
    pending = [];
    if (batch.length) onFlush(batch);
  }
  return {
    push(payload) {
      if (closed) return;
      pending = mergeTelemetryPoints(pending, payload, limit);
      if (pending.length && timer === null) timer = schedule(flush, delay);
    },
    dispose() {
      closed = true;
      if (timer !== null) cancel(timer);
      timer = null;
      pending = [];
    }
  };
}
