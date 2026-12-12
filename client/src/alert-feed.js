/** Merge alert history and live events without replacing valid dashboard state. */
export function mergeAlerts(current, incoming) {
  const seen = new Set();
  const valid = [];
  for (const alert of [...(Array.isArray(current) ? current : []), ...(Array.isArray(incoming) ? incoming : [])]) {
    if (!alert || typeof alert !== 'object' || typeof alert.at !== 'string' ||
        !Number.isFinite(Date.parse(alert.at)) || typeof alert.message !== 'string') continue;
    const id = [alert.id, alert._id].find(value => typeof value === 'string' && value.length > 0);
    if (id && seen.has(id)) continue;
    if (id) seen.add(id);
    valid.push(alert);
  }
  return valid.sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 30);
}
