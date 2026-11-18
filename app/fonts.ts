import { DM_Mono, DM_Sans, Space_Grotesk } from 'next/font/google';

// Self-hosted at build time: no requests to Google from visitors' browsers.
const sans = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-sans', display: 'swap' });
const mono = DM_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });
const display = Space_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-display', display: 'swap' });

export const fontClasses = `${sans.variable} ${mono.variable} ${display.variable}`;
