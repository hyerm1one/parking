import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { feeFor, toMin } from '@/lib/format';

export const dynamic = 'force-dynamic';

// POST { at: 'HH:MM' } → 미리 종료하고 남은 금액 환불
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { at } = (await req.json()) as { at: string };
  const s = await prisma.bookingSession.findUnique({ where: { id: params.id } });
  if (!s) return NextResponse.json({ error: 'not found' }, { status: 404 });
  const actual = feeFor(toMin(at) - toMin(s.entry), s.hourly, s.dayMax);
  const refund = Math.max(0, s.prepaid + s.extraPaid - actual);
  const updated = await prisma.bookingSession.update({
    where: { id: s.id },
    data: { status: 'ENDED', endedAt: at, actualFee: actual, refund },
  });
  return NextResponse.json(updated);
}
