import { test } from 'node:test';
import assert from 'node:assert/strict';

// Pure unit tests: no database required.
const base = { DATABASE_URL: 'postgresql://u:p@localhost:5432/db' };
const { configProblems } = await import('../server/env');
const { clientIp } = await import('../server/security');

test('production configuration is validated with every problem listed', () => {
  assert.deepEqual(configProblems({ ...base, NODE_ENV: 'production', APP_URL: 'https://app.example.com' }), []);
  const problems = configProblems({ ...base, NODE_ENV: 'production', APP_URL: 'http://app.example.com/path', DEMO_PROJECT_KEY: 'ifp_demo', FEEDBACK_ALLOWED_ORIGINS: 'https://ok.example.com,not-an-origin' });
  assert.equal(problems.length, 4, problems.join('\n'));
  assert.ok(problems.some(p => p.includes('https://')));
  assert.ok(problems.some(p => p.includes('no path')));
  assert.ok(problems.some(p => p.includes('DEMO_TOKEN_SECRET')));
  assert.ok(problems.some(p => p.includes('not-an-origin')));
});

test('production requires APP_URL except on Vercel, and rejects bad database URLs', () => {
  assert.ok(configProblems({ ...base, NODE_ENV: 'production' }).some(p => p.startsWith('APP_URL')));
  assert.deepEqual(configProblems({ ...base, NODE_ENV: 'production', VERCEL: '1' }), []);
  assert.ok(configProblems({ DATABASE_URL: 'mysql://nope' }).length > 0);
  assert.ok(configProblems({}).length > 0);
  assert.equal(configProblems({ ...base, NODE_ENV: 'production', APP_URL: 'http://localhost:3000' }).length, 0);
  assert.equal(configProblems({ ...base, DEMO_PROJECT_KEY: 'ifp_demo', DEMO_TOKEN_SECRET: 'x'.repeat(32), REGISTRATION_MODE: 'invite', TRUST_PROXY: '' }).length, 0);
  assert.ok(configProblems({ ...base, REGISTRATION_MODE: 'closed' }).length > 0);
});

test('client IP headers are ignored unless a proxy is trusted', () => {
  const saved = { ...process.env };
  try {
    Object.assign(process.env, base); delete process.env.VERCEL; delete process.env.TRUST_PROXY;
    const request = new Request('http://localhost/x', { headers: { 'x-forwarded-for': '6.6.6.6, 9.9.9.9', 'x-real-ip': '7.7.7.7' } });
    assert.equal(clientIp(request), 'unknown', 'spoofable headers must not select a rate-limit bucket');
    process.env.TRUST_PROXY = 'true';
    assert.equal(clientIp(request), '9.9.9.9', 'uses the entry the trusted proxy itself recorded');
    delete process.env.TRUST_PROXY; process.env.VERCEL = '1';
    assert.equal(clientIp(request), '7.7.7.7');
  } finally { for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key]; Object.assign(process.env, saved); }
});
