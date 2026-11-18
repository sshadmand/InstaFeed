import { handler } from '@/server/handlers/platform';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export { handler as GET, handler as POST };
