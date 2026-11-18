// Runs once when the Next.js server starts. A misconfigured deployment should refuse to boot
// (with every problem listed) instead of failing on the first user request.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NEXT_PHASE === 'phase-production-build') return;
  const { validateEnv } = await import('./server/env');
  validateEnv();
}
