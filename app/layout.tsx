import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { fontClasses } from './fonts';

// Page styles are plain global CSS imported by each page, so move between the site, /review and
// /playground with ordinary <a> links (full page loads), not <Link>, to keep their styles apart.
export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL?.trim() || 'http://localhost:3000'),
  title: 'InstaFeed — feedback, right where it happens.',
  description: 'InstaFeed helps product teams collect screenshot feedback, reactions, and comments in private project workspaces.',
  icons: { icon: '/brandmark.svg' },
};
export const viewport: Viewport = { themeColor: '#f8f8fc', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className={fontClasses}><body>{children}</body></html>;
}
