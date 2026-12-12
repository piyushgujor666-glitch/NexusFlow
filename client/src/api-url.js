/** Resolve API requests to localhost in development and same-origin in production. */
export function resolveApiBaseUrl(configuredUrl, isDevelopment) {
  const configured = typeof configuredUrl === 'string'
    ? configuredUrl.trim().replace(/\/+$/, '')
    : '';

  if (configured) return configured;
  return isDevelopment ? 'http://localhost:4000' : '';
}
