# NexusFlow daily development log

This document records verified repository work and remaining MID-review evidence. Commit day eligibility is determined by Infotact, not by this file.

## Day 1 — 14 November 2026 (IST)
- Created the initial full-stack scaffold in GitHub.
- Added MongoDB Time-Series initialization, Express ingestion API, RxJS rule engine, React Flow graph editor, live Socket.IO telemetry, benchmark script, and review documentation.
- GitHub commits were made on this date. Frontend build and real MongoDB benchmark were not verified.

## Day 2 — 15 November 2026 (IST)
- Hardened `server/src/graph.js` to validate graph IDs, sensor IDs, strict numeric parameters, duplicate connections, disconnected sensors, dead-end processors, cycles, and source-to-alert paths.
- Expanded `server/test/graph.test.js` to 13 automated cases, including multi-alert fan-out and JSON serialization.
- Ran `npm test` with Node.js 22 locally: **13 tests passed, 0 failed**.
- GitHub commits:
  - [Rule compiler validation](https://github.com/piyushgujor666-glitch/NexusFlow/commit/e8c1ec86151a5322ede8958dfe6c08f8da6ef385)
  - [Regression tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/472405125ae11368b210ade2ba34a4af3beb5bb9)

## MID-review requirements still pending
1. Connect the `NexusFlow` repository and `main` branch in the Infotact portal and verify that it counts activity.
2. Submit Week 1 and Week 2 write-ups with actual screenshots and observations.
3. Collect real MongoDB time-series and telemetry ingestion screenshots.
4. Run and record the requested 5,000 writes/sec ingestion audit; no result has been claimed yet.
5. Complete the remaining distinct days of meaningful GitHub development.

Run the graph tests with `cd server && npm install && npm test`.

### Additional work — 15 November 2026, evening
- Extracted `normalizeReading` and `normalizeBatch` into `server/src/telemetry.js` for consistent input validation.
- Updated API and simulator to use shared normalization; batch input is validated in full before database insertion is attempted.
- Added eight new telemetry unit test cases, including malformed sensor IDs, invalid timestamps, non-finite values and batch limits.
- Verified all three updated files are present in the GitHub `main` branch. **The eight new tests have not yet been executed against a local checkout**; run `cd server && npm test` before claiming they pass.
- Commits: [validation module](https://github.com/piyushgujor666-glitch/NexusFlow/commit/1885c6908177e92c5374d5693c1ad7df0778d2cc), [API integration](https://github.com/piyushgujor666-glitch/NexusFlow/commit/b485f98a16f2c43e155ea981d726562d22d36136), [regression tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/978882c5128324598e1f8b860e1e17c2157232b0).
- These changes were made on the already-counted 15 November development day; they do **not** add a third distinct commit day.


## Day 3 — 16 November 2026 (IST)
- Reworked ingestion benchmarking to exercise the real Express HTTP endpoint through configurable concurrent clients.
- Added input bounds for COUNT (up to 1,000,000), BATCH (up to 5,000), and CONCURRENCY (up to 32), plus API health checking and insert-count verification.
- Added benchmark results for wall-clock writes/sec and batch latency p50, p95, and maximum. Nonpassing throughput sets a nonzero exit code to avoid presenting a missed target as success.
- Added five automated benchmark regression tests and ran the equivalent tests locally using Node.js 22: **5 passed, 0 failed**. A full repository integration test run was not performed.
- Real MongoDB throughput: **not measured**; 5,000 writes/sec target remains unverified.
- Example measured workload (run with MongoDB and API started): `cd server && CONCURRENCY=4 BATCH=1000 COUNT=20000 npm run benchmark` (PowerShell: `$env:CONCURRENCY=4; $env:BATCH=1000; $env:COUNT=20000; npm run benchmark`).
- Commits: [concurrent benchmark runner](https://github.com/piyushgujor666-glitch/NexusFlow/commit/f538d4bea21c893cfe67849796b1237b302858ef), [CLI integration](https://github.com/piyushgujor666-glitch/NexusFlow/commit/b065f84157175e8b943f71ff07c7cd8210195121), [benchmark regression tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/3158f5c9fde0014941298b5459f55d31c418af22).
- Portal tracking and the two weekly write-up submissions must still be confirmed by the user in Infotact.


### Additional Day 3 work — 16 November 2026, evening (IST)
- Hardened the RxJS rule compiler against malformed stream points, synchronous and asynchronous alert callback failures, and repeated shutdown calls.
- Rejected deployment after closure and preserved existing active subscriptions when graph validation fails.
- Added six focused RxJS engine tests for moving averages, sensor filtering, redeployment, failure isolation, and lifecycle handling.
- **Verification:** committed files were read back from GitHub. The RxJS tests were **not executed** because the isolated test environment lacked the `rxjs` dependency and its installation timed out. Run `cd server && npm ci` (or `npm install` if no lockfile) followed by `npm test` in an environment with package access.
- Commits: [engine reliability](https://github.com/piyushgujor666-glitch/NexusFlow/commit/f86eb5fdb50f662ca492fb56ace2062d488114d3), [engine regression tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/ac78428657a75450cf7a487f2e870087dd681c8d).
- All changes remain on the already-counted 16 November development day; distinct GitHub commit days remain **3 of 10**. Infotact portal synchronization and weekly write-up submissions remain unverified.


## Day 4 — 17 November 2026 (IST)
- Added `server/src/time-series.js` to validate native MongoDB time-series configuration, not merely a matching collection name.
- Updated `server/src/db.js` to reject incompatible `telemetry` collections on startup and close MongoDB connections when initialization fails.
- Handled the MongoDB namespace-exists race by re-reading and verifying the resulting collection.
- Added seven focused tests in `server/test/time-series.test.js` covering creation, reuse, wrong collection type, wrong metadata field, creation errors and concurrent creation races.
- **Verification:** the focused tests were run against the new local source with Node.js: **7 passed, 0 failed**. The full backend test suite and live MongoDB integration were not run.
- **Still pending:** actual MongoDB time-series screenshot, 5,000 writes/sec ingestion audit, and two real Infotact weekly write-up submissions. Portal syncing has not been verified.
- Commits: [time-series verification](https://github.com/piyushgujor666-glitch/NexusFlow/commit/dcdcd7534835b58215ea6f992f585c4e64293dee), [database startup safeguard](https://github.com/piyushgujor666-glitch/NexusFlow/commit/e53ee6be797769bb5ca982fd3ef0715eb98880d6), [test coverage](https://github.com/piyushgujor666-glitch/NexusFlow/commit/c33930a469614b63a01ebbaf9063c74dc2eb6319).
- Verify MongoDB locally by starting it, running the backend, then executing `db.getCollectionInfos({name:'telemetry'})` in `mongosh`.


### Additional Day 4 work — 17 November 2026, evening (IST)
- Updated the React frontend telemetry socket handler to support both individual and array event payloads, filter non-finite readings and retain the latest 70 samples. The initial recent-readings API response is now checked before updating chart state.
- Expanded `docs/WEEKLY_WRITEUPS.md` into two evidence-aware draft summaries, with concrete implemented modules, known limitations, reproducible verification steps and explicit unverified submission status.
- **Verification:** the changed frontend and documentation files were read back from GitHub after commit. A production frontend build and live Socket.IO integration were **not executed**, so runtime UI correctness remains unverified.
- Commits: [telemetry UI payload handling](https://github.com/piyushgujor666-glitch/NexusFlow/commit/5af5ec7cc3cdfe4168c444a22c4fa6cd22099dd6), [weekly write-up drafts](https://github.com/piyushgujor666-glitch/NexusFlow/commit/6952b6e90f1fa9b5f83d1abbf5929ca239d97663).
- **Distinct GitHub commit days remain 4/10** (November 14–17); no additional day is claimed for this evening's work. Infotact submission, MongoDB throughput and both weekly write-up uploads remain unverified.


## Day 5 — 18 November 2026 (IST)
- Implemented browser graph export as downloadable `nexusflow-graph.json` and import from a local JSON file in the React Flow editor.
- Added `client/src/flow-json.js`: portable JSON with node types, canvas coordinates, configuration and edge relationships; strips temporary React Flow runtime fields and rejects oversized or malformed snapshots.
- Imported graphs are not automatically deployed; the user must explicitly click **Deploy graph**, where backend validation remains authoritative.
- Added nine client-side pure Node serialization regression tests (round-tripping, malformed data, duplicate nodes and edges, unknown nodes and file size), and styled the import control.
- **Verification:** files committed to and re-read from GitHub. Test execution and a production browser build are not yet verified; this environment could not access GitHub via local git to check out the full source. Run `cd client && npm install && node --test test/flow-json.test.js && npm run build` on a connected machine.
- Real MongoDB 5,000 writes/sec throughput, Infotact recognition and both weekly write-up submissions remain unverified.
- Commits: [JSON serialization](https://github.com/piyushgujor666-glitch/NexusFlow/commit/038958ec438fb8f9e4ee5fe15ef152650391bf5b), [editor controls](https://github.com/piyushgujor666-glitch/NexusFlow/commit/1a872dfaf866ada79c7bd55fc6d8325ca001e61f), [nine test cases](https://github.com/piyushgujor666-glitch/NexusFlow/commit/076567a1c0ba20510d8d4cc234a473b77848e1fc), [styling](https://github.com/piyushgujor666-glitch/NexusFlow/commit/70e2f40f3219f4ca9c544cbe80205e626496d14e).

### Additional Day 5 work — 18 November 2026, evening (IST)
- Found a mismatch: the graph exporter could previously generate JSON that the importer rejected (for example duplicate connections, invalid coordinates or oversized snapshots).
- The exporter now runs the same parser validation before offering a download, preventing unusable snapshots.
- Added two regression cases for invalid exports and exposed the client tests through `npm test` in `client/package.json` (11 serialization test cases total).
- **Verification:** GitHub files were updated. Local GitHub checkout remains blocked because `github.com` DNS resolution failed in the runner; the 11 tests and frontend build were **not run**. Execute `cd client && npm install && npm test && npm run build` with network access.
- Commits: [export validation](https://github.com/piyushgujor666-glitch/NexusFlow/commit/611166c4ff44306dd98dc3ac58cbf23423971144), [regression tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/9f6b6e35166addbaccc0366b2c1f9a01e6c7346f), [test script](https://github.com/piyushgujor666-glitch/NexusFlow/commit/e1640c4aa78778b10de48e722c74e67f07610555).
- Still **5 distinct commit days of 10** (November 14–18); same-day commits do not add a sixth. Week 1 and Week 2 write-ups exist as drafts but neither Infotact submission is verified. No live MongoDB throughput result is available.


## Day 6 — 19 November 2026 (IST)
- Tightened telemetry timestamp parsing: API input must now use ISO 8601 date-time syntax with an explicit `Z` or numeric timezone offset. This prevents ambiguous local-time strings from being interpreted differently across hosts.
- Added three focused regression tests for rejecting ambiguous dates, accepting explicit offsets/fractional seconds, and rejecting impossible month values.
- **Verification:** committed files read back from GitHub `main`. Tests and a live MongoDB integration run were **not executed** in this run. Execute `cd server && npm install && npm test` with dependencies available.
- **Compatibility:** clients previously sending date-only or timezone-less timestamp strings must now send timezone-qualified ISO date-times; missing timestamps still default to the server clock.
- Follow-up fix: corrected regex escaping in the ISO date-time matcher ([commit](https://github.com/piyushgujor666-glitch/NexusFlow/commit/577805b63155d6877c646402b1face7bdab220f2)).
- Commits: [timestamp validation](https://github.com/piyushgujor666-glitch/NexusFlow/commit/02746f5fb7fa1f474000e9bd143fae1b1e864b0f), [timestamp tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/c477fdf96d226bbee44af50ada41db76a994856d).
- This is the sixth distinct GitHub development date (November 14–19), subject to Infotact recognition. Both weekly write-ups remain unverified as submitted, and the real MongoDB 5,000 writes/sec benchmark remains outstanding.


### Additional Day 6 work — 19 November 2026 (IST)
- Added `server/src/telemetry-audit.js` to read actual MongoDB `collStats` for the native time-series `telemetry` collection, including reading count, logical size, allocated storage bytes, index bytes, and allocation per reading.
- Added the `GET /api/telemetry/audit` Express route. It returns HTTP 503 if database statistics are unavailable instead of inventing measurements.
- Added six focused `node:test` cases in `server/test/telemetry-audit.test.js`. Ran them locally with Node.js: **6 passed, 0 failed** using mocked MongoDB operations. The full backend test suite and a live database were not executed in this run.
- **Real audit evidence remains outstanding:** start MongoDB and the backend, generate telemetry, save the response of `GET http://localhost:4000/api/telemetry/audit`, and run `npm run benchmark` to capture actual throughput. The `collStats` allocated bytes represent database collection allocation and not necessarily physical disk usage.
- Commits: [storage audit module](https://github.com/piyushgujor666-glitch/NexusFlow/commit/816794a595ff0ad827b5c43f1c3492608e1efe01), [audit tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/5321ab10ada3b4132d63f14f983fb8d6c72f7b64), [Express audit endpoint](https://github.com/piyushgujor666-glitch/NexusFlow/commit/039a41d5ffac7855a3f7755be16d551e5a89005a).
- These additional commits share **19 November**, already a recorded development day, so the distinct GitHub day count remains **6/10**. Weekly write-up submissions and Infotact portal sync remain unverified.


## Day 7 — 20 November 2026 (IST)
- Inspected GitHub commit history: the last recorded work before this change was on 19 November, so 20 November establishes a new distinct development day.
- Fixed the telemetry ISO date-time parser to accept valid fractional seconds (e.g. `2026-11-20T08:00:00.125Z`) and explicit UTC offsets without accidentally matching backslashes.
- Added calendar validation for leap years, impossible day-of-month values, and out-of-range hours/minutes/seconds/timezone offsets; this prevents JavaScript Date normalization from silently accepting invalid calendar readings.
- Added `server/test/timestamp-cases.test.js` with five focused regression cases; **5/5 passed using Node.js 22 on the authored local code copy**. The complete remote repository test suite remains unverified.
- Added `.github/workflows/ci.yml` to run backend tests, client serialization tests, and a Vite production build on pushes and pull requests to `main`. Workflow file was committed, but GitHub Actions completion/pass has not been verified.
- Expanded README with setup commands, CI guidance, evidence endpoints, and a clear distinction between targets and observed measurements.
- Commits: [timestamp parser fix](https://github.com/piyushgujor666-glitch/NexusFlow/commit/fab73491e7cef9f2d2d3f9806099e9d5bc3a69c1), [regression tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/84bc0d9fabfb5fc053d6252b2f33990bdf880777), [automated CI](https://github.com/piyushgujor666-glitch/NexusFlow/commit/4aafed9f44e4ef8017dbda18d787e1907f6d3544), [setup instructions](https://github.com/piyushgujor666-glitch/NexusFlow/commit/88a7ef87ca7e7036b945bbb888aa0c7f27aa1904).
- **Progress:** 7 unique GitHub commit dates from 14–20 November (subject to Infotact recognition). 3 additional distinct development dates remain; both weekly write-ups remain unverified as submitted. Real MongoDB throughput of 5,000 writes/sec and live storage measurements remain unverified.

### Additional Day 7 work — 20 November 2026, evening (IST)
- Extended the benchmark CLI to collect verified MongoDB time-series storage metrics before and after its real HTTP ingestion workload.
- Added `server/src/benchmark-storage.js` with validation of collection identity, nonnegative numeric metrics, and an acknowledged-insert consistency check. Deltas include logical bytes, allocated bytes, index bytes and document count.
- Added four focused tests in `server/test/benchmark-storage.test.js` for successful capture, unavailable/invalid metrics, concurrent writers and inconsistent counts.
- The benchmark now fails explicitly when storage evidence cannot be collected rather than printing an incomplete report as if verified. Concurrent external writes can inflate observed storage deltas, which the report discloses.
- **Verification:** changes committed and GitHub file read-back pending; the new tests, full CI workflow, live MongoDB audit and actual 5,000 writes/sec result have not been verified in this run.
- Commits: [storage evidence helpers](https://github.com/piyushgujor666-glitch/NexusFlow/commit/1c5aab02e0328fbeb4ffc5449cab01610a4e620e), [benchmark integration](https://github.com/piyushgujor666-glitch/NexusFlow/commit/7c79b6cb625fae107befa926e3505a75055f76e3), [regression tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/abaea037923076aa1c5a859b473df2d80330d0a5).
- Same calendar date as Day 7: **7/10 distinct GitHub commit days**, not 8. Infotact portal recognition and both weekly write-up submissions remain unverified.


## Day 8 — 21 November 2026 (IST)
- Inspected repository history: latest prior commits were made on 20 November, making today's verified changes a new distinct development day.
- Added `server/src/ingestion.js`: reusable single and batch telemetry HTTP handlers, with **HTTP 400 for invalid readings** and **HTTP 503 for database failures**. Readings only enter the RxJS engine after an acknowledged database write.
- Updated `server/src/index.js` to use the shared handlers. A successful persisted write remains HTTP 201 even if a best-effort WebSocket broadcast or rule callback fails; errors are logged rather than reported as failed storage.
- Bound live WebSocket batch payloads to the latest 70 samples per batch, while persisting and evaluating all incoming readings. The frontend already supports array-shaped telemetry events.
- Added seven dependency-free regression tests in `server/test/ingestion.test.js` covering single and batch ingestion, invalid payloads, persistence failure, array broadcast bounds, and handler failure isolation.
- **Verified:** Ran `node --test /mnt/data/nexusflow_day8/test/ingestion.test.js` using Node.js 22.16.0: **7 passed, 0 failed**. Git blob hashes for the committed handler and tests exactly match the tested local files. The modified Express integration file was re-read on GitHub `main`.
- **Unverified:** Full backend integration tests, live MongoDB ingestion, production frontend build, 5,000 writes/sec benchmark and CI pass. This run did not execute those.
- **Known limitation:** With unordered MongoDB batch insertion, an insertMany error could mean partial database persistence. The API returns 503 and does not broadcast/evaluate a failed batch, but retries are **not idempotent**. A later milestone should introduce event IDs or an idempotent ingestion strategy for production.
- Commits: [handlers](https://github.com/piyushgujor666-glitch/NexusFlow/commit/b3d84b572f1306e059a237973e5529f7e60cd6b2), [regression tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/929a88bd9eaa217f8e5a4f000acf7d02d247992d), [Express integration](https://github.com/piyushgujor666-glitch/NexusFlow/commit/e37193c933701e9ebc06ede34e9077d77c14b1f5).
- **GitHub distinct commit days:** 8 of 10 (14–21 November), subject to Infotact's acceptance rules. The two weekly write-ups remain drafts and have **not** been verified as submitted in Infotact.


### Additional Day 8 work — 21 November 2026 (IST), evening
- Added configurable `REQUEST_TIMEOUT_MS` (default 30,000; permitted 1,000–300,000) to the HTTP ingestion benchmark. Both API health checks and each batch POST now receive an `AbortSignal.timeout` signal, avoiding indefinite waits on a stalled service.
- Updated the benchmark regression suite for the new options shape and added two tests for invalid timeout values and request signal propagation.
- **Verification:** Files committed through the connected GitHub API and inspected from the `main` branch. The complete benchmark suite was **not run** in this environment: the local checkout failed because `github.com` DNS resolution was unavailable. No real HTTP throughput measurement was performed.
- Commits: [timeout support](https://github.com/piyushgujor666-glitch/NexusFlow/commit/817691854ced1ae4b3e82ff908dbf6c75ccf3c16), [regression tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/6789442c970b083414ec424149caca7a96f5c7af).
- These commits remain on the **same eighth distinct development day**. Two further separate commit dates remain, subject to Infotact recognition. Weekly write-up submissions and the 5,000 writes/sec benchmark are not verified.


## Day 9 — 22 November 2026 (IST)
- Reviewed `main` GitHub history: latest prior commits were on 21 November. Today's code and documentation commits establish the ninth distinct GitHub development date, subject to Infotact recognition.
- Found a graph deployment consistency gap: MongoDB saved a new active flow before RxJS rule activation; a failed engine deployment left stored configuration ahead of running rules.
- Added `server/src/flow-deployment.js` to validate incoming graph JSON, queue flow writes in one API process, differentiate invalid payloads (HTTP 400) from storage/activation failures (HTTP 503), and attempt to restore the previous MongoDB graph when RxJS activation fails.
- Integrated `GET /api/flow` and `POST /api/flow` with the new handlers in `server/src/index.js`. WebSocket notification failure does not make an otherwise successful deployment appear unsuccessful.
- Added nine dependency-free unit tests in `server/test/flow-deployment.test.js`: successful persistence and activation, validation, database failure, activation rollback, rollback failure reporting, socket failure isolation, read consistency, concurrent save ordering and dependency checks.
- **Verification:** Ran the nine focused tests locally with Node.js v22.16.0: **9 passed, 0 failed**. Verified that both committed new files' Git blob hashes exactly match the tested local files. Read back the updated API integration on GitHub.
- Updated `docs/WEEKLY_WRITEUPS.md` with recent implementation evidence and the corrected nine-day GitHub count. Both write-ups are **drafts**, not confirmed Infotact submissions.
- **Limitations:** This is a single-process deployment queue, not a distributed MongoDB transaction. Rollback can itself fail; that failure is logged for manual reconciliation. The full backend test suite, GitHub Actions success, live MongoDB integration, frontend build, and the 5,000-writes/sec throughput audit were not verified today.
- Commits: [serialized flow deployment](https://github.com/piyushgujor666-glitch/NexusFlow/commit/8cf85b295a3baac19e9945e8f2c3b52052d5dbc5), [nine unit tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/3e8f17166cba4d5d027aaa702577f1133fb1403e), [Express integration](https://github.com/piyushgujor666-glitch/NexusFlow/commit/2609e956441f414b4f26c34dfd758d327d437d88), [weekly draft update](https://github.com/piyushgujor666-glitch/NexusFlow/commit/40449662bf28db902ee468d1135774cb9406e520).
- **Infotact checklist:** 9/10 distinct GitHub dates as observed, 0/2 weekly write-up submissions verified, real 5,000 writes/sec benchmark still pending, portal synchronization unverified.


### Additional Day 9 work — 22 November 2026, evening (IST)
- Inspected the latest commit history and React Flow JSON import/export code in `piyushgujor666-glitch/NexusFlow`. November 22 already had Day 9 commits; this work **does not** add a tenth distinct development day.
- Fixed an import collision: two different connections could reuse the same explicit edge ID, and a generated fallback `e-1` could collide with a later explicitly named edge. `client/src/flow-json.js` now rejects duplicate explicit IDs, reserves them before generating fallback IDs, and produces deterministic noncolliding IDs for edges missing an ID.
- Added three client regression cases in `client/test/flow-json.test.js` for duplicate explicit IDs, fallback/explicit collisions and multiple missing IDs.
- **Verification:** The updated implementation and test files were read back from GitHub `main` after both commits. **Tests were not executed in this run**: local `git ls-remote` could not resolve `github.com`, preventing a local checkout. Do not treat committed test cases as passing CI evidence.
- Remaining: 1 additional distinct GitHub commit date to reach 10/10 (subject to Infotact recognition), two weekly write-up submissions unverified, and live MongoDB throughput and full CI verification outstanding.
- Commits: [edge ID import fix](https://github.com/piyushgujor666-glitch/NexusFlow/commit/6a4b6380ce8766f5ec42555d44c8479aeecfbe70), [regression tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/7d1e74f13baa957e89afbe4571f02fb407787fcc).


## Day 10 — 23 November 2026 (IST)
- Extracted the recent telemetry GET handler into `server/src/recent-telemetry.js` and wired it into the Express API.
- Invalid sensor IDs still receive HTTP 400; MongoDB query/cursor failures now correctly return HTTP 503 instead of mislabeling storage outages as bad client requests.
- Added four regression tests for default sensor selection, latest-100 ordering, validation short-circuiting, and synchronous/asynchronous database failures.
- Verified the changed source and test files by reading them back from GitHub; the new tests and live MongoDB integration have **not** been executed in this run.
- Commits: [handler](https://github.com/piyushgujor666-glitch/NexusFlow/commit/9851e8def140bc17ddac68b8c6ac90f0dffbdad5), [API wiring](https://github.com/piyushgujor666-glitch/NexusFlow/commit/f31cd3ee5e2384808823db47606109510d2f15b6), [regression tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/6de62d1a3417eaa835c58f2bc19632980670d320).
- GitHub history now contains commits on ten distinct IST dates, November 14–23. Infotact recognition, both weekly write-up submissions, passing CI, and a measured 5,000-writes/sec benchmark remain unverified.


### Additional Day 10 work — 23 November 2026 (IST)
- Independently verified `main` GitHub history: 86 commits returned across **10 distinct IST dates**, 14–23 November 2026. This satisfies the observed GitHub date-count criterion; Infotact portal recognition is **not** verified.
- Fixed `GET /api/telemetry/recent` handling of explicitly supplied malformed `sensor` query parameters. Repeated parameters (arrays), objects, null, numbers, empty IDs, and unsafe IDs now return HTTP 400 rather than silently using `turbine-1`. Requests with no `sensor` parameter still default to `turbine-1`.
- Added five tests in `server/test/recent-telemetry-inputs.test.js`, and ran them together with the four existing recent-telemetry tests on Node.js v22.16.0: **9 passed, 0 failed**.
- **Verification:** The locally tested handler and tests match GitHub `main` blob hashes: handler `c5e1b752da6359a8796ae9a4a546fa6fe30f5197`, new tests `5abd9c0b88875d464e0790c63b76f54130e71ec9`, existing tests `96e11ce80fbb9ad8cebefcb568d79827adf4360d`.
- Updated `docs/INFOTACT_CHECKLIST.md` and `docs/WEEKLY_WRITEUPS.md` to record the observed 10/10 GitHub milestone without claiming portal acceptance.
- **Unverified:** Full server test suite, GitHub Actions CI outcome, live MongoDB integration, 5,000 writes/sec throughput benchmark, screenshots, portal synchronization, and both weekly write-up submissions.
- Commits: [sensor validation fix](https://github.com/piyushgujor666-glitch/NexusFlow/commit/29093f8309cc240db5e4b0561692e1bea8288b20), [five regression tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/9200eb293c28e193f917cd5a41a3f965adb8bc51), [checklist](https://github.com/piyushgujor666-glitch/NexusFlow/commit/ca8c3c5282642ab849c15acaeb121ed2d284c3d2), [weekly write-ups](https://github.com/piyushgujor666-glitch/NexusFlow/commit/bbe443d05388d7d05df15fd4ae48b35588205d18).


### Additional Day 10 work — 23 November 2026 (IST), benchmark audit deadline
- Applied `REQUEST_TIMEOUT_MS` to both pre- and post-benchmark MongoDB storage-audit HTTP calls. Previously, only health and ingestion requests were bounded, so an unresponsive storage-audit endpoint could stall evidence collection.
- Added two focused tests covering deadline propagation and rejection of invalid audit timeout values.
- Verified the committed source and test files via GitHub read-back. **Tests and live MongoDB benchmark were not executed in this run**; no throughput or CI pass is claimed.
- Commits: [audit timeout](https://github.com/piyushgujor666-glitch/NexusFlow/commit/20f79a9e119b61dc50b23a2366cd9282c0ffb08b), [CLI integration](https://github.com/piyushgujor666-glitch/NexusFlow/commit/22ac6c3c4c077766cf20b804986dc3a227e0b1b0), [tests](https://github.com/piyushgujor666-glitch/NexusFlow/commit/ccfbf8755a769c2c4a95dff78954ab3e6d80a8ee).
- The repository already has commits on 10 distinct IST dates (14–23 November). This same-day work does not increase the count. Infotact portal acceptance, both weekly submissions, and the measured 5,000 writes/sec target remain unverified.

## Day 11 — 10 December 2026 (IST)
- Added `server/src/api-errors.js`, a reusable Express error middleware for consistent JSON error responses.
- Malformed JSON requests now return HTTP 400, oversized request bodies return HTTP 413, and unexpected server errors return a generic HTTP 500 response without exposing internal error details to clients.
- Integrated the middleware after the API routes so errors raised by the JSON body parser and route middleware use the same response format. Errors raised after response headers are sent are forwarded to Express.
- Added four dependency-free regression tests in `server/test/api-errors.test.js` for malformed JSON, oversized bodies, generic error redaction/logging, and already-sent response handling.
- **Local verification:** Node.js v22.16.0 — **4 tests passed, 0 failed** for the new middleware suite.
- **Pending verification:** the full GitHub Actions backend/frontend workflow will be checked after this commit. Live MongoDB and production deployment were not tested as part of this API middleware change.

## Day 12 — 11 December 2026 (IST)
- Extracted the recent-alerts endpoint into `server/src/alerts.js` so database query behavior can be tested independently of the Express server.
- Preserved the existing API contract: `GET /api/alerts` still returns up to 30 alerts ordered newest-first.
- Added an explicit HTTP 503 response when MongoDB fails during either query creation or asynchronous cursor materialization. The failure is logged, rather than becoming an unhandled rejected Express 4 async route.
- Added four dependency-free regression tests in `server/test/alerts.test.js` for ordering/limit behavior, synchronous query failures, asynchronous cursor failures, and dependency validation.
- **Local verification:** Node.js v22.16.0 — **4 tests passed, 0 failed** for the new alerts handler suite.
- **Pending verification:** GitHub Actions for this commit will be checked after push. Live MongoDB and production deployment were not tested as part of this change.

## Day 13 — 12 December 2026 (IST)
- Verified that Day 12's GitHub Actions workflow completed successfully: https://github.com/piyushgujor666-glitch/NexusFlow/actions/runs/48732065261.
- Fixed the dashboard's alert-history request so HTTP errors and non-array responses no longer overwrite its alert array. Display an accessible status message when history is unavailable.
- Added `client/src/alert-feed.js` to merge saved alerts with live Socket.IO events, discard malformed alerts, deduplicate matching MongoDB _id / socket id values, sort by time and retain the newest 30 alerts. Late history responses no longer discard live alerts.
- Added four dependency-free tests in `client/test/alert-feed.test.js`. Node.js v22.16.0: **4 passed, 0 failed** on the new helper and test source. Both committed blobs must match the locally tested Git hashes before publishing.
- The browser integration, full CI for this commit, live MongoDB benchmark, and Infotact submission remain unverified at the time of writing.
- Added root `vercel.json` with Vercel Services for the Vite client and Express server; API paths route to the server before the frontend catch-all. This records the deployment configuration only; a Vercel deployment has not yet been run.
 
### Vercel connectivity follow-up — 12 December 2026
- Fixed the production API base URL: if `VITE_API_URL` is not provided, local development still uses `http://localhost:4000`, while production uses same-origin relative API paths instead of incorrectly requesting the visitor's own `localhost:4000`.
- Routed `/socket.io/*` to the Express service before the frontend catch-all so Socket.IO polling and WebSocket upgrade requests reach the backend.
- Exported the Node HTTP server for Vercel's Express/WebSocket runtime and prevented the local `server.listen()` call from running in the Vercel function environment. Local development still starts the listener normally.
- Vercel startup now requires `MONGO_URI` to be configured instead of silently attempting to connect to localhost in production.
- Added five dependency-free API URL resolution tests: **5 passed, 0 failed** with Node.js v22.16.0. Full GitHub Actions, Vercel deployment, MongoDB connectivity and live Socket.IO integration remain pending.
- Added `docs/VERCEL_DEPLOYMENT.md` documenting the required Vercel Services project setting, private backend environment variables and post-deployment health/socket checks. The Vercel dashboard setting and environment variables must still be completed by the repository owner.

## Day 14 — 13 December 2026 (IST)
- Confirmed the previous Vercel connectivity commit `7dca916` completed GitHub Actions successfully.
- Added `client/src/api-health.js` so the dashboard considers the backend healthy only when `GET /api/health` returns a successful response with both `ok: true` and `database: "connected"`.
- The dashboard now checks health immediately and refreshes every 15 seconds, prevents overlapping health checks, and cancels the timer/request when the component unmounts.
- Hardened saved graph loading by checking the HTTP status and validating that the response contains node and edge arrays before updating React Flow state.
- Added distinct accessible status badge styles for Connected, API offline and Loading states.
- Added six dependency-free health-check tests. Local Node.js test run: **6 passed, 0 failed**.
- Updated README and Vercel deployment instructions to explain the health badge and verification behavior.
- **Not yet verified:** full GitHub Actions for this commit, Vercel production deployment, live MongoDB ping, and live Socket.IO telemetry.

## Day 15 — 15 December 2026 (IST)
- Confirmed Day 14's dashboard API health-monitoring commit passed GitHub Actions: https://github.com/piyushgujor666-glitch/NexusFlow/actions/runs/49331081129.
- Added `client/src/telemetry-feed.js` to merge recent REST telemetry with live Socket.IO readings, keep readings chronological, remove duplicate sensor/timestamp/value samples, reject malformed/non-finite values, and cap the feed at 70 points.
- Updated the dashboard so a late REST history response merges into current state instead of replacing and losing readings already received over Socket.IO.
- Configured explicit Socket.IO reconnection settings and added visible live-feed states for Connecting, Connected, Reconnecting, and Offline. Server-initiated disconnects trigger a client reconnect attempt; socket and manager listeners are cleaned up when the dashboard unmounts.
- Added seven dependency-free regression tests for single/batch payloads, history/live merging, deduplication, feed bounds, malformed values, input immutability and invalid limits.
- **Local verification:** Node.js v22.16.0 — **7 tests passed, 0 failed** for the new telemetry-feed helper.
- **Not yet verified:** full GitHub Actions for this commit, browser-level Socket.IO reconnect behavior, live telemetry through the deployed Vercel services, and MongoDB production connectivity.

## Day 16 — 16 December 2026 (IST)
- Verified Day 15 CI success: https://github.com/piyushgujor666-glitch/NexusFlow/actions/runs/49509977840.
- Added `client/src/telemetry-buffer.js`: coalesces incoming Socket.IO readings into 100 ms batches, retains at most 70 pending display points using the existing merge helper, and cancels queued updates on unmount.
- Integrated the buffer into the dashboard's socket lifecycle, memoized the latest 35 chart points, and disabled repeated line animations. Backend ingestion and persistence are unchanged; buffering affects only the displayed recent window.
- Added six regression tests in `client/test/telemetry-buffer.test.js`, covering event coalescing, bounds and ordering, malformed input, repeated flushes, cleanup and validation.
- **Local verification:** Node.js v22.16.0, six focused tests passed, zero failed; source and test Git blob hashes checked against the tested files. The test verifies 20 events coalesce into one flush with a controlled scheduler, not a measured browser performance benchmark.
- Full CI for this commit, browser profiling, production Vercel deployment and live MongoDB/Socket.IO integration remain unverified.

## Day 17 — 17 December 2026 (IST)
- Confirmed Day 16's GitHub Actions workflow passed: https://github.com/piyushgujor666-glitch/NexusFlow/actions/runs/49716318540.
- Added `server/src/request-security.js` to apply baseline API response security headers: content-type sniffing protection, clickjacking protection, a restrictive API content security policy, a permissions policy, a strict referrer policy, and `Cache-Control: no-store` for API responses.
- Protected the JSON write endpoints `POST /api/flow`, `POST /api/telemetry`, and `POST /api/telemetry/batch` by requiring an `application/json` content type. Unsupported or missing media types receive HTTP 415. Bodyless simulation controls and read-only endpoints remain unaffected.
- Registered the middleware before CORS and JSON body parsing so security headers are set even when JSON parsing later fails.
- Added seven dependency-free tests in `server/test/request-security.test.js` covering response headers, JSON/charset acceptance, missing and unsupported content types, read/bodyless route behavior, exact route matching, and configuration validation.
- **Local verification:** Node.js v22.16.0 — **7 tests passed, 0 failed**. Git blob hashes for the new middleware and test files were computed from the tested local files and checked before push.
- Added `docs/SECURITY.md` describing the middleware behavior and remaining production security work. This is a baseline hardening change, not authentication, authorization, distributed rate limiting, or a full security audit.
- **Not yet verified:** full GitHub Actions for this commit, live Vercel deployment, browser/API integration, authentication/authorization, and production security testing.

## Day 18 — 18 December 2026 (IST)
- Confirmed Day 17's GitHub Actions workflow passed: https://github.com/piyushgujor666-glitch/NexusFlow/actions/runs/49985370090.
- Added `server/src/request-monitor.js` for structured HTTP request monitoring: logs responses taking at least 500 ms, completed HTTP 5xx responses, and interrupted connections. A request matching multiple conditions generates one entry with multiple reasons.
- Registered the monitoring middleware before security checks, CORS and JSON parsing. Log entries contain method, registered route pattern (or `unmatched`), completed status (or `null` on interruption), elapsed milliseconds and reasons; this middleware does not log raw URLs, query strings or bodies.
- Fast successful responses are not logged. The middleware removes its counterpart event listener on completion/interruption, preventing duplicate reports.
- Added seven dependency-free tests for fast responses, slow requests, quick and slow 5xx responses, interruptions, completed-close handling, and configuration validation.
- **Local verification:** Node.js v24.24.0 — **7 tests passed, 0 failed**; entry-point syntax checked. Updated README with monitoring behavior and fixed a literal newline formatting typo.
- **Pending verification:** full CI after this commit, live Express/MongoDB integration, production log collection and performance benchmark. No live throughput improvement or production deployment is claimed.

## Day 19 — 19 December 2026 (IST)
- Confirmed Day 18's GitHub Actions completed successfully: https://github.com/piyushgujor666-glitch/NexusFlow/actions/runs/50282053475.
- Added `npm run smoke` in the server package, a read-only deployment smoke test for health, saved graph, recent telemetry, alerts, and native time-series audit contracts.
- Checks reject HTML (including frontend routing mistakes), redirects, unsuccessful HTTP status and malformed JSON/contracts; each has a configurable timeout. The tool continues checking the remaining endpoints after a failure and exits nonzero if any fail.
- Added seven dependency-free mocked-fetch regression tests, covering success, input validation, routes, deadlines, failure handling, and contract validation. Local Node.js v24.24.0: **7 passed, 0 failed**; CLI syntax also checked.
- Documented local and deployed usage in the README and Vercel guide. No live deployment URL or MongoDB instance was supplied, so no live smoke test or throughput measurement is claimed.

## Day 20 — 19 December 2026 (IST; completed early alongside Day 19)
- Confirmed Day 19's GitHub Actions workflow passed: https://github.com/piyushgujor666-glitch/NexusFlow/actions/runs/50441877557.
- Added a dependency-free root `npm run verify` release command to execute release-runner tests, backend tests, frontend tests and the Vite production build in sequence after package dependencies are installed.
- Added a structured per-stage verification summary and failure exit status, with remaining stages still run even when one stage fails. The CLI invokes npm via Node rather than platform-specific shell commands.
- Added five release-runner unit tests and included them in the GitHub Actions backend job. Local Node.js v24.24.0: **5 passed, 0 failed**. Also verified the CLI's actual subprocess orchestration and exit status using temporary dummy packages for success and simulated failure; this fixture is not a real backend/frontend build.
- Added `docs/RELEASE_HANDOFF.md` with reproducible commands, verified CI links, actual evidence status and remaining production limitations; linked it from README.
- Day 11–20 development milestones are complete; Day 19 and Day 20 share the real commit date of 19 December. They count as two commits, not two distinct activity dates. Live MongoDB, deployed system, actual 5,000 writes/sec benchmark, final CI and portal submission still require verification.
