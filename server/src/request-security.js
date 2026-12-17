const DEFAULT_JSON_WRITE_PATHS = [
  '/api/flow',
  '/api/telemetry',
  '/api/telemetry/batch'
];

/** Apply baseline API response headers and require JSON on body-bearing write routes. */
export function createRequestSecurityMiddleware({ jsonWritePaths = DEFAULT_JSON_WRITE_PATHS } = {}) {
  if (!Array.isArray(jsonWritePaths) || jsonWritePaths.some(path => typeof path !== 'string' || !path.startsWith('/'))) {
    throw new TypeError('JSON write paths must be an array of absolute paths');
  }

  const protectedPaths = new Set(jsonWritePaths);
  return function requestSecurity(req, res, next) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'; base-uri 'none'");

    if (typeof req.path === 'string' && req.path.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store');
    }

    const method = String(req.method || '').toUpperCase();
    if (['POST', 'PUT', 'PATCH'].includes(method) && protectedPaths.has(req.path)) {
      const contentType = req.headers?.['content-type'];
      if (typeof contentType !== 'string' || !/^application\/json(?:\s*;|$)/i.test(contentType)) {
        return res.status(415).json({ error: 'Content-Type must be application/json' });
      }
    }

    return next();
  };
}
