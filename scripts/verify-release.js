import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runReleaseChecks } from './release-checks.js';

const npmCli = process.env.npm_execpath;
if (!npmCli) {
  console.error('Run this command through npm: npm run verify');
  process.exitCode = 1;
} else {
  const cwd = fileURLToPath(new URL('../', import.meta.url));
  // Running npm's JavaScript CLI via Node avoids platform-specific shell quoting.
  const result = runReleaseChecks(args => spawnSync(process.execPath, [npmCli, ...args], {
    cwd, stdio: 'inherit', shell: false
  }));
  console.log('\nRelease verification:');
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exitCode = 1;
}
