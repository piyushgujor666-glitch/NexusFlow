/** Merge REST history and Socket.IO readings into a bounded chronological feed. */
function asList(value) {
  return Array.isArray(value) ? value : [value];
}

function timestampOf(point) {
  const value = point?.timestamp ?? point?.at;
  if (value instanceof Date) return value.getTime();
  return typeof value === 'string' ? Date.parse(value) : Number.NaN;
}

function identityOf(point) {
  const timestamp = timestampOf(point);
  const sensor = point.metadata?.sensor ?? point.sensor;
  if (typeof sensor === 'string' && Number.isFinite(timestamp)) {
    return `reading:${sensor}:${timestamp}:${point.value}`;
  }
  const id = point._id ?? point.id;
  return typeof id === 'string' && id.length > 0 ? `id:${id}` : null;
}

export function mergeTelemetryPoints(current, incoming, limit = 70) {
  if (!Number.isSafeInteger(limit) || limit < 1) {
    throw new RangeError('Telemetry feed limit must be a positive integer');
  }

  const seen = new Set();
  const valid = [];
  for (const point of [...asList(current), ...asList(incoming)]) {
    if (!point || typeof point !== 'object' || !Number.isFinite(point.value)) continue;
    const identity = identityOf(point);
    if (identity && seen.has(identity)) continue;
    if (identity) seen.add(identity);
    valid.push({ point, timestamp: timestampOf(point), order: valid.length });
  }

  // Sort only when every point has a timestamp; otherwise preserve arrival order.
  if (valid.every(item => Number.isFinite(item.timestamp))) {
    valid.sort((a, b) => a.timestamp - b.timestamp || a.order - b.order);
  }

  return valid.slice(-limit).map(item => item.point);
}
