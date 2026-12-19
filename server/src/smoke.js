import { smokeOptions, runDeploymentSmoke } from './deployment-smoke.js';

try {
  const report = await runDeploymentSmoke(smokeOptions());
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exitCode = 1;
} catch {
  console.error('Smoke check configuration failed. Verify API_URL and SMOKE_TIMEOUT_MS.');
  process.exitCode = 1;
}
