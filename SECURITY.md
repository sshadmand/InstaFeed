# Security policy

Please report vulnerabilities privately through GitHub's **Report a vulnerability** option on the
[Security tab](https://github.com/sshadmand/InstaFeed/security/advisories/new) rather than a public issue.
Include steps to reproduce and the affected version. We aim to acknowledge reports within a few days.

## Hardening built in

- Strict per-request Content-Security-Policy (nonce-based), HSTS, `frame-ancestors 'none'`, and restrictive Permissions-Policy.
- Passwords use salted scrypt; sessions and API keys are stored only as SHA-256 hashes; session cookies are `HttpOnly`, `SameSite=Lax`, and `__Host-` prefixed over HTTPS.
- State-changing account/workspace requests must come from the configured `APP_URL` origin.
- Per-IP and per-account rate limits on sign-in, and per-project limits on feedback submission.
- Configuration is validated at startup; the server refuses to boot with an unsafe or incomplete production setup.

## Operating a deployment

- Keep real credentials out of the repository. `.env*` files (except `.env.example`) are git-ignored.
- Use separate databases for production and preview/staging, with a least-privilege database user.
- Run behind HTTPS. Set `APP_URL` to the exact public origin, and `TRUST_PROXY=true` only behind a trusted proxy.
- Remove `FEEDBACK_REVIEW_TOKEN` once legacy reports are imported.
