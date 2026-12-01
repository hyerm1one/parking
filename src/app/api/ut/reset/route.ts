import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ensureDemoActive } from '@/lib/server';

export const dynamic = 'force-dynamic';

// POST { pid, clearEvents? } → 참가자 예약 초기화
export async function POST(req: Request) {
  const { pid, clearEvents } = (await req.json()) as { pid: string; clearEvents?: boolean };
  if (!pid) return NextResponse.json({ error: 'pid 필요' }, { status: 400 });
  await prisma.booking.deleteMany({ where: { participantId: pid } });
  if (clearEvents) await prisma.event.deleteMany({ where: { participantId: pid } });
  await ensureDemoActive(pid);
  return NextResponse.json({ ok: true });
}
