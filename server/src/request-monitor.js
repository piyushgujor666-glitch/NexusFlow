/** Log slow, failed, or interrupted HTTP requests without logging request data. */
export function createRequestMonitor({
  slowThresholdMs = 500,
  clock = () => performance.now(),
  logger = entry => console.warn(JSON.stringify(entry))
} = {}) {
  if (!Number.isFinite(slowThresholdMs) || slowThresholdMs < 0) {
    throw new TypeError('slowThresholdMs must be a non-negative finite number');
  }

  return function requestMonitor(req, res, next) {
    const started = clock();

    function report(interrupted) {
      // Express exposes the registered route pattern, not the raw URL or query.
      const route = typeof req.route?.path === 'string' ? req.route.path : 'unmatched';
      const durationMs = Math.max(0, clock() - started);
      const status = interrupted ? null : res.statusCode;
      const reasons = [];
      if (interrupted) reasons.push('interrupted');
      if (status !== null && status >= 500) reasons.push('server_error');
      if (durationMs >= slowThresholdMs) reasons.push('slow');
      if (!reasons.length) return;

      logger({
        event: 'http_request',
        method: req.method,
        route,
        status,
        durationMs: Math.round(durationMs * 100) / 100,
        reasons
      });
    }

    function onFinish() {
      res.removeListener('close', onClose);
      report(false);
    }
    function onClose() {
      res.removeListener('finish', onFinish);
      report(!res.writableFinished);
    }

    // Register before other middleware, including body parsing.
    res.once('finish', onFinish);
    res.once('close', onClose);
    next();
  };
}
