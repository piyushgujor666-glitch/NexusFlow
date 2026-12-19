# Deploy NexusFlow with Vercel Services

NexusFlow uses two services in one repository: the Vite dashboard under `client/` and the Express + Socket.IO backend under `server/`. The root `vercel.json` routes API and Socket.IO requests to the backend service and all remaining paths to the frontend.

## Vercel project settings

1. Import the existing `piyushgujor666-glitch/NexusFlow` GitHub repository. Keep the repository root as the project root; do not set the project root to `client/` or `server/`.
2. In the Vercel project Build and Deployment settings, select **Services** as the project framework/preset. Vercel Services must be enabled for the project; having a `services` object in `vercel.json` alone does not switch the dashboard setting.
3. Keep the committed `vercel.json`. It defines the `client` Vite service and `server` Express service. The rewrite order sends `/api/*` and `/socket.io/*` to the backend before the frontend catch-all.
4. Add the backend environment variables in the Vercel project:
   - `MONGO_URI`: the MongoDB connection string for a reachable MongoDB deployment. Keep this value private; do not commit it.
   - `DB_NAME`: database name (for example, `nexusflow`).
   - `CLIENT_ORIGIN`: only needed when the browser frontend is hosted on a different origin. For the single-domain Services deployment, browser requests are same-origin.
5. For a single-domain Vercel Services deployment, leave `VITE_API_URL` unset. The production frontend now uses relative `/api/*` requests and connects Socket.IO to the current website origin. During local development it continues to default to `http://localhost:4000`.
6. Redeploy from the Vercel dashboard after the project setting and environment variables are saved.

## Verify the deployment

1. Open `https://YOUR-DEPLOYMENT-DOMAIN/api/health`. A healthy backend returns JSON with `ok: true` and `database: "connected"`.
2. Open the dashboard. Its status badge checks `/api/health` on load and every 15 seconds. It displays **Connected** only when the API confirms MongoDB is connected; otherwise it displays **API offline**. The saved graph loads separately from `/api/flow`.
3. Start the simulator. Check the browser Network panel for a successful `/socket.io/` connection and verify that telemetry readings and alerts update.
4. If health returns an error, check the Vercel server-service runtime logs and confirm that `MONGO_URI` and `DB_NAME` are set correctly.

## Automated read-only smoke check

When the backend is running, execute from `server/`:

```bash
npm run smoke
```

For a deployed origin, use PowerShell:

```powershell
$env:API_URL = "https://YOUR-DEPLOYMENT-DOMAIN"
npm run smoke
Remove-Item Env:API_URL
```

Or macOS/Linux: `API_URL=https://YOUR-DEPLOYMENT-DOMAIN npm run smoke`.

The command checks five JSON GET endpoints: health, saved graph, recent telemetry, alerts and native time-series storage audit. Any failed check exits nonzero. It refuses redirects and checks response contracts, which helps identify an incorrect frontend catch-all rewrite. Requests default to a five-second timeout per endpoint (`SMOKE_TIMEOUT_MS` may override it). The report contains endpoint names and pass/fail reasons, not raw telemetry or private configuration. This command does not write to MongoDB, test WebSocket delivery or measure throughput.

## Important

The GitHub changes configure the application for the Vercel Services runtime; they do not create a Vercel project, set dashboard framework options, add private environment variables, or prove a production deployment. Those steps must be completed in the Vercel account. Never paste the MongoDB connection string into a public issue or commit it to Git.
