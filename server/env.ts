import { z } from 'zod';

/**
 * Single source of truth for server configuration.
 *
 * - `env()` parses `process.env` on every call (cheap, and lets tests change values).
 *   It validates types and applies defaults, nothing more.
 * - `validateEnv()` additionally enforces deployment rules (HTTPS, secret length, required
 *   values in production). It runs once at server start from `instrumentation.ts` and fails fast.
 *
 * Never read `process.env` directly elsewhere in server code. Browser-visible values must be
 * prefixed `NEXT_PUBLIC_` and are never secrets.
 */

const blank = (value: unknown) => (typeof value === 'string' && value.trim() === '' ? undefined : value);
const optional = <T extends z.ZodType>(schema: T) => z.preprocess(blank, schema.optional());
const flag = (fallback: boolean) => z.preprocess(blank, z.enum(['true', 'false']).optional()).transform((value) => value === undefined ? fallback : value === 'true');
const list = z.preprocess(blank, z.string().optional()).transform((value) => (value ?? '').split(',').map((entry) => entry.trim()).filter(Boolean));

const schema = z.object({
  NODE_ENV: optional(z.string()),
  DATABASE_URL: z.preprocess(blank, z.string({ error: 'DATABASE_URL is required.' }).regex(/^postgres(ql)?:\/\//, 'DATABASE_URL must be a postgres:// or postgresql:// URL.')),
  DATABASE_POOL_MAX: z.preprocess(blank, z.coerce.number().int().min(1).max(50).default(5)),
  APP_URL: optional(z.url({ error: 'APP_URL must be a full URL such as https://example.com.' })),
  REGISTRATION_MODE: z.preprocess(blank, z.enum(['open', 'invite']).default('open')),
  FEEDBACK_ALLOWED_ORIGINS: list,
  FEEDBACK_REVIEW_TOKEN: optional(z.string()),
  TRUST_PROXY: flag(false),
  AUTO_MIGRATE: optional(z.enum(['true', 'false'])),
  DEMO_PROJECT_KEY: optional(z.string().max(100)),
  DEMO_TOKEN_SECRET: optional(z.string()),
  ENABLE_PLAYGROUND: flag(false),
});

export type Env = z.infer<typeof schema>;

export class ConfigError extends Error {}

export function env(): Env {
  const result = schema.safeParse(process.env);
  if (!result.success) throw new ConfigError(describe(result.error));
  return result.data;
}

/** Run schema changes lazily on requests? On by default outside production only. */
export function autoMigrate(config = env()) {
  return config.AUTO_MIGRATE ? config.AUTO_MIGRATE === 'true' : config.NODE_ENV !== 'production';
}

/** The origin browsers use to reach this deployment (no trailing slash, no path). */
export function configuredOrigin(): string | undefined {
  const value = process.env.APP_URL?.trim();
  return value ? new URL(value).origin : undefined;
}

/** The sample dashboard is for development and previews; production hides it unless ENABLE_PLAYGROUND=true. */
export function playgroundEnabled() {
  return process.env.NODE_ENV !== 'production' || process.env.VERCEL_ENV === 'preview' || process.env.ENABLE_PLAYGROUND === 'true';
}

/** Public key the browser widget on the homepage uses. Read at request time, so no rebuild is needed. */
export function publicDemoKey(): string | undefined {
  const pick = (value?: string) => value?.trim() || undefined;
  return pick(process.env.NEXT_PUBLIC_DEMO_PROJECT_KEY) ?? pick(process.env.VITE_DEMO_PROJECT_KEY) /* legacy Vite name */ ?? pick(process.env.DEMO_PROJECT_KEY);
}

/** Deployment rules. Returns every problem found so operators can fix them in one pass. */
export function configProblems(source: Record<string, string | undefined> = process.env): string[] {
  const result = schema.safeParse(source);
  if (!result.success) return result.error.issues.map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`);
  const config = result.data; const problems: string[] = [];
  const production = config.NODE_ENV === 'production';
  // Vercel derives the origin from each request, which is what Preview deployments need; everywhere else it must be explicit.
  if (production && !config.APP_URL && !source.VERCEL) problems.push('APP_URL: set it to this deployment’s public HTTPS origin.');
  if (config.APP_URL) {
    const url = new URL(config.APP_URL); const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (url.username || url.password) problems.push('APP_URL: must not contain credentials.');
    if (production && url.protocol !== 'https:' && !local) problems.push('APP_URL: must use https:// in production (cookies are marked Secure).');
    if (url.pathname !== '/' || url.search || url.hash) problems.push('APP_URL: use the bare origin only, with no path, query, or trailing slash.');
  }
  if (config.DEMO_PROJECT_KEY && (config.DEMO_TOKEN_SECRET?.length ?? 0) < 32) problems.push('DEMO_TOKEN_SECRET: required (32+ random characters) when DEMO_PROJECT_KEY is set. Generate one with: openssl rand -base64 48');
  if (config.DEMO_TOKEN_SECRET && config.DEMO_TOKEN_SECRET.length < 32) problems.push('DEMO_TOKEN_SECRET: must be at least 32 characters.');
  for (const origin of config.FEEDBACK_ALLOWED_ORIGINS) {
    try { if (new URL(origin).origin !== origin) throw new Error(); } catch { problems.push(`FEEDBACK_ALLOWED_ORIGINS: "${origin}" is not an exact origin such as https://app.example.com.`); }
  }
  return problems;
}

/** Throws one readable error listing every configuration problem. Call once at server start. */
export function validateEnv() {
  const problems = configProblems();
  if (problems.length) throw new ConfigError(`Invalid InstaFeed configuration:\n${problems.map((problem) => ` - ${problem}`).join('\n')}`);
  const config = env();
  if (config.NODE_ENV === 'production' && !config.TRUST_PROXY && !process.env.VERCEL) {
    console.warn('InstaFeed: TRUST_PROXY is not true, so every client shares one rate-limit bucket. Run behind a reverse proxy that sets X-Forwarded-For and set TRUST_PROXY=true.');
  }
  if (config.FEEDBACK_REVIEW_TOKEN) console.warn('InstaFeed: FEEDBACK_REVIEW_TOKEN is set. Remove it once legacy reports are imported.');
}

function describe(error: z.ZodError) {
  return `Invalid InstaFeed configuration: ${error.issues.map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`).join('; ')}`;
}
