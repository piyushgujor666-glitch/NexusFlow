/** Return true only when the API confirms both service and database health. */
export async function checkApiHealth(apiBaseUrl, fetchImpl = globalThis.fetch, signal) {
  if (typeof fetchImpl !== 'function') return false;

  try {
    const response = await fetchImpl(`${apiBaseUrl}/api/health`, { signal });
    if (!response?.ok) return false;

    const payload = await response.json();
    return payload?.ok === true && payload?.database === 'connected';
  } catch {
    return false;
  }
}
