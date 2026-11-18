import type { Metadata } from 'next';
import { connection } from 'next/server';
import { ReviewApp } from '@/components/review-app';
import './review.css';

export const metadata: Metadata = {
  title: 'InstaFeed workspace',
  robots: { index: false, follow: false },
  // Invitation links carry a one-time token in the URL fragment; never leak the page URL to other sites.
  referrer: 'no-referrer',
};

export default async function ReviewPage() {
  await connection(); // per-request render so the CSP nonce from proxy.ts is applied
  return <ReviewApp />;
}
