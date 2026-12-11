/** Return the latest alerts while keeping database failures distinct from empty results. */
export function createAlertsHandler({ collection, logger = console }) {
  if (!collection || typeof collection.find !== 'function') {
    throw new TypeError('Alerts collection is required');
  }

  return async function alerts(_req, res) {
    try {
      const items = await collection.find({})
        .sort({ at: -1 })
        .limit(30)
        .toArray();
      return res.json(items);
    } catch (error) {
      logger.error('Alerts query failed:', error);
      return res.status(503).json({ error: 'Alerts storage unavailable' });
    }
  };
}
