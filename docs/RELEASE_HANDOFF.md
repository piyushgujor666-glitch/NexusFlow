# NexusFlow sprint handoff — 19 December 2026 (IST)

## What is ready in source

- React Flow rule editor, graph JSON import/export, server validation and RxJS pipeline execution.
- Express telemetry ingestion, MongoDB native Time-Series setup, recent readings, alerts and storage audit.
- Dashboard connectivity, buffered live telemetry, API security headers and request monitoring.
- Configurable HTTP ingestion benchmark, read-only deployment smoke checks, automated release verification and GitHub Actions.
- Vercel Services configuration and documented deployment steps.

Day 19 and Day 20 were completed on the same actual calendar date (19 December 2026). They are two development milestones, not two different GitHub activity dates.

## Reproduce the release checks

Use Node.js 22 and npm, then run from the repository root:

```bash
npm --prefix server install --no-audit --no-fund
npm --prefix client install --no-audit --no-fund
npm run verify
```

The command checks the release runner, backend tests, frontend tests and frontend production build. It continues through each stage, prints a JSON pass/fail summary, and returns a nonzero exit status if any stage fails. It does not install dependencies, start servers, run the live benchmark or claim a deployment.

## Verify the running system

1. Configure a reachable MongoDB database using `server/.env.example`. Never commit the real URI. Start the server with `npm --prefix server run dev`.
2. In another terminal run `npm --prefix client run dev`. Open the dashboard at `http://localhost:5173`.
3. Run `npm --prefix server run smoke` against the local API. To target a deployed origin, follow [Vercel deployment instructions](VERCEL_DEPLOYMENT.md).
4. In the dashboard, export/import the example graph and deploy it. Start simulation on a test instance; verify live telemetry and alerts. Stop the simulator when finished.
5. Run `npm --prefix server run benchmark` **only against an authorized test instance**: this command inserts real telemetry, so avoid production data. Record observed throughput, latency, environment and pre/post storage evidence. A 5,000 writes/sec goal is not an achieved measurement without an actual run.
6. Review the [GitHub Actions history](https://github.com/piyushgujor666-glitch/NexusFlow/actions) for the precise release commit and preserve real test output.

## Evidence status

| Evidence | Status |
| --- | --- |
| Day 18 full CI | Confirmed passing, [run 50282053475](https://github.com/piyushgujor666-glitch/NexusFlow/actions/runs/50282053475) |
| Day 19 smoke-check unit tests | 7 passed locally using mocked HTTP responses |
| Day 20 release-runner tests | 5 passed locally using simulated command results; CLI success/failure verified with temporary test fixture packages |
| Day 19 full CI | Confirmed passing, [run 50441877557](https://github.com/piyushgujor666-glitch/NexusFlow/actions/runs/50441877557) |
| Day 20 full CI | Check the actual run after publication |
| Live MongoDB and deployment smoke checks | Not run in this environment |
| Live Socket.IO delivery, throughput, storage and memory measurements | Not verified |
| Infotact portal sync and actual weekly write-up submissions | Not verified; submit and confirm manually |

## Remaining production concerns

The prototype is not a hardened public IoT service. Authentication/authorization, distributed rate limiting, coordinated flow deployment between replicas, persistent simulation and live WebSocket deployment behavior need further design and verification. See [security notes](SECURITY.md). Do not expose private data or assume serverless process state is shared/durable. See [MID review checklist](INFOTACT_CHECKLIST.md) and [weekly write-up drafts](WEEKLY_WRITEUPS.md).
