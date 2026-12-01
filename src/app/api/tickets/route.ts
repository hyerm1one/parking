import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { bookingDTO, ensureDemoActive } from '@/lib/server';

export const dynamic = 'force-dynamic';

// GET /api/tickets?pid=P01 → 내 이용권 (이용 중 데모 포함)
export async function GET(req: Request) {
  const pid = new URL(req.url).searchParams.get('pid');
  if (!pid) return NextResponse.json({ error: 'pid 필요' }, { status: 400 });
  await ensureDemoActive(pid);
  const rows = await prisma.booking.findMany({
    where: { participantId: pid },
    include: { sessions: { include: { spot: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(rows.map(bookingDTO));
}
