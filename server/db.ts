import pg, { type PoolClient } from 'pg';
import { autoMigrate, env } from './env';

// The pool is created on first use so `next build` and tooling can import this module without a database.
// It lives on globalThis so dev-server hot reloads do not leak connections.
const store = globalThis as typeof globalThis & { __instafeedPool?: pg.Pool };
function getPool() {
  if (!store.__instafeedPool) {
    const config = env();
    store.__instafeedPool = new pg.Pool({
      connectionString: config.DATABASE_URL, max: config.DATABASE_POOL_MAX,
      idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000,
      // Runaway queries and stuck transactions must not hold connections forever.
      statement_timeout: 15_000, idle_in_transaction_session_timeout: 15_000,
    });
    store.__instafeedPool.on('error', (error) => console.error('Postgres pool error', error.message));
  }
  return store.__instafeedPool;
}
export const pool: Pick<pg.Pool, 'query' | 'connect'> & { end(): Promise<void> } = {
  query: ((...args: unknown[]) => (getPool().query as (...a: unknown[]) => unknown)(...args)) as pg.Pool['query'],
  connect: (() => getPool().connect()) as pg.Pool['connect'],
  async end() { const current = store.__instafeedPool; store.__instafeedPool = undefined; await current?.end(); },
};
export async function transaction<T>(fn: (db: PoolClient) => Promise<T>): Promise<T> {
  const db = await pool.connect();
  try { await db.query('BEGIN'); const result = await fn(db); await db.query('COMMIT'); return result; }
  catch (error) { await db.query('ROLLBACK').catch(() => undefined); throw error; }
  finally { db.release(); }
}
let ready: Promise<void> | undefined;
/** Applies the schema. Idempotent and safe to run concurrently (advisory lock). Used by `npm run db:migrate`. */
export function migrate() {
  return ready ??= transaction(async (db) => {
    await db.query("SELECT pg_advisory_xact_lock(816472901)");
    await db.query(`
      CREATE TABLE IF NOT EXISTS instafeed_users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text NOT NULL UNIQUE,
        password_hash text NOT NULL, recovery_hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS instafeed_sessions (
        token_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES instafeed_users ON DELETE CASCADE,
        expires_at timestamptz NOT NULL DEFAULT now() + interval '30 days'
      );
      CREATE TABLE IF NOT EXISTS companies (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL,
        owner_id uuid NOT NULL REFERENCES instafeed_users, created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS teams (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL REFERENCES companies ON DELETE CASCADE,
        name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS team_members (
        team_id uuid NOT NULL REFERENCES teams ON DELETE CASCADE,
        user_id uuid NOT NULL REFERENCES instafeed_users ON DELETE CASCADE, PRIMARY KEY(team_id, user_id)
      );
      CREATE TABLE IF NOT EXISTS projects (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), team_id uuid NOT NULL REFERENCES teams ON DELETE CASCADE,
        name text NOT NULL, public_key text NOT NULL UNIQUE, allowed_origins text[] NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS team_invites (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), team_id uuid NOT NULL REFERENCES teams ON DELETE CASCADE,
        email text NOT NULL, token_hash text NOT NULL UNIQUE,
        expires_at timestamptz NOT NULL DEFAULT now() + interval '7 days'
      );
      CREATE TABLE IF NOT EXISTS project_api_keys (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), project_id uuid NOT NULL REFERENCES projects ON DELETE CASCADE,
        name text NOT NULL, token_hash text NOT NULL UNIQUE, created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE IF NOT EXISTS feedback_submissions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(),
        app_name text NOT NULL DEFAULT '', page_url text NOT NULL, page_title text NOT NULL DEFAULT '',
        comment text NOT NULL DEFAULT '', screenshot_data_url text NOT NULL, user_agent text NOT NULL DEFAULT '',
        reaction text CHECK (reaction IN ('up', 'down'))
      );
      ALTER TABLE feedback_submissions ADD COLUMN IF NOT EXISTS reaction text CHECK (reaction IN ('up', 'down'));
      ALTER TABLE feedback_submissions ADD COLUMN IF NOT EXISTS project_id uuid REFERENCES projects;
      ALTER TABLE feedback_submissions ADD COLUMN IF NOT EXISTS update_token_hash text;
      CREATE INDEX IF NOT EXISTS feedback_project_date ON feedback_submissions(project_id, created_at DESC, id DESC);
      CREATE INDEX IF NOT EXISTS teams_company ON teams(company_id);
      CREATE INDEX IF NOT EXISTS team_members_user ON team_members(user_id);
      CREATE INDEX IF NOT EXISTS projects_team ON projects(team_id);
      CREATE INDEX IF NOT EXISTS sessions_user ON instafeed_sessions(user_id);
      CREATE TABLE IF NOT EXISTS rate_limits (key text PRIMARY KEY, count integer NOT NULL, expires_at timestamptz NOT NULL);
      DELETE FROM instafeed_sessions WHERE expires_at < now();
      DELETE FROM team_invites WHERE expires_at < now();
      DELETE FROM rate_limits WHERE expires_at < now();
    `);
  }).catch((error) => { ready = undefined; throw error; });
}

/** Request handlers call this. In production the schema is migrated at deploy time instead (AUTO_MIGRATE=false). */
export async function ensureSchema() { if (autoMigrate()) await migrate(); }

/** Best-effort cleanup of expired rows; called occasionally from sign-in traffic. */
export async function purgeExpired() {
  await pool.query(`DELETE FROM instafeed_sessions WHERE expires_at < now(); DELETE FROM team_invites WHERE expires_at < now(); DELETE FROM rate_limits WHERE expires_at < now();`);
}
