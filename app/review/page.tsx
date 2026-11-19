import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { ReviewApp } from '@/components/review-app';
import { configuredOrigin } from '@/server/env';
import { cookieToken, sessionUser } from '@/server/security';
import './review.css';

export const metadata: Metadata = {
  title: 'InstaFeed workspace',
  robots: { index: false, follow: false },
  // Invitation links carry a one-time token in the URL fragment; never leak the page URL to other sites.
  referrer: 'no-referrer',
};

export default async function ReviewPage() {
  await connection(); // per-request render so the CSP nonce from proxy.ts is applied
  const cookieStore = await cookies();
  const request = new Request(configuredOrigin() ?? 'http://localhost:3000', { headers: { cookie: cookieStore.toString() } });
  // Decide from the session before any UI. A lookup failure with a cookie present stays on the
  // signed-in path so a database blip cannot flash the login form.
  let signedIn = false;
  if (cookieToken(request)) {
    try { signedIn = Boolean(await sessionUser(request)); } catch { signedIn = true; }
  }
  return <ReviewApp signedIn={signedIn} />;
}
