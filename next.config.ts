import type { NextConfig } from 'next';

const appUrl = process.env.APP_URL?.trim();
const appHost = appUrl ? new URL(appUrl).hostname : undefined;
const localHost = !appHost || ['localhost', '127.0.0.1', '[::1]'].includes(appHost) || /^[\d.]+$/.test(appHost);

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  // The feedback widget's voice input needs the microphone on this origin; nothing else is needed.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=(), payment=(), usb=(), interest-cohort=()' },
];

const config: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  reactStrictMode: true,
  // `pg` uses optional native bindings; keep it out of the bundle.
  serverExternalPackages: ['pg'],
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Customers import the SDK from their own origin, which needs CORS and a short cache.
      { source: '/sdk/:path*', headers: [
        { key: 'Access-Control-Allow-Origin', value: '*' },
        { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
        { key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' },
      ] },
    ];
  },
  async redirects() {
    return [
      // Links from the previous static site (including emailed invitations) keep working.
      { source: '/review.html', destination: '/review', permanent: true },
      { source: '/playground.html', destination: '/playground', permanent: true },
      { source: '/index.html', destination: '/', permanent: true },
      ...(localHost || appHost!.startsWith('www.') ? [] : [{
        source: '/:path*', has: [{ type: 'host' as const, value: `www.${appHost}` }],
        destination: `${new URL(appUrl!).origin}/:path*`, permanent: true,
      }]),
    ];
  },
};

export default config;
