/** Return consistent, non-sensitive JSON errors for Express middleware failures. */
export function createApiErrorHandler({ logger = console.error } = {}) {
  return function apiErrorHandler(error, _req, res, next) {
    if (res.headersSent) {
      next(error);
      return;
    }

    if (error?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON request body' });
      return;
    }

    if (error?.type === 'entity.too.large' || error?.status === 413 || error?.statusCode === 413) {
      res.status(413).json({ error: 'Request body too large' });
      return;
    }

    logger('Unhandled API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  };
}
