import { copyFile, mkdir } from 'node:fs/promises';

// A public browser bundle lets hosted and self-hosted customers install without a registry account.
// Next.js serves everything under public/ at the site root, so this becomes /sdk/instafeed.es.js.
await mkdir('public/sdk', { recursive: true });
await copyFile('dist-sdk/feedback-fab.es.js', 'public/sdk/instafeed.es.js');
