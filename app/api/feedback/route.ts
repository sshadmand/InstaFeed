import { handler } from '@/server/handlers/feedback';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// The SDK runs on customers' sites, so this route answers CORS preflights itself (per-project origins).
export { handler as GET, handler as POST, handler as PATCH, handler as OPTIONS };
