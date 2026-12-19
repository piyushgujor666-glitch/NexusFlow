/** The same dependency-installed verification stages used by CI. */
export function releaseStages() {
  return [
    { name: 'Release runner tests', args: ['run', 'test:release'] },
    { name: 'Backend tests', args: ['--prefix', 'server', 'test'] },
    { name: 'Frontend tests', args: ['--prefix', 'client', 'test'] },
    { name: 'Frontend build', args: ['--prefix', 'client', 'run', 'build'] }
  ];
}

/** Run every stage in order, so one failure does not hide later diagnostics. */
export function runReleaseChecks(run, { logger = console.log } = {}) {
  const stages = [];
  for (const stage of releaseStages()) {
    logger('\n=== ' + stage.name + ' ===');
    let result;
    try { result = run(stage.args); }
    catch { result = null; }
    const ok = result?.status === 0 && !result?.error && !result?.signal;
    stages.push({
      name: stage.name,
      ok,
      exitCode: Number.isInteger(result?.status) ? result.status : null
    });
  }
  return { ok: stages.every(stage => stage.ok), stages };
}
