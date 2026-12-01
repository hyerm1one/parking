import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// GET /api/admin/events  (헤더 x-admin-key = ADMIN_KEY)
export async function GET(req: Request) {
  const key = process.env.ADMIN_KEY;
  if (key && req.headers.get('x-admin-key') !== key) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const pid = new URL(req.url).searchParams.get('pid') ?? undefined;
  const events = await prisma.event.findMany({
    where: pid ? { participantId: pid } : undefined,
    orderBy: { createdAt: 'asc' },
    take: 5000,
  });
  return NextResponse.json(events);
}
