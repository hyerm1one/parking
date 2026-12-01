import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { fromMin, toMin } from '@/lib/format';

export const dynamic = 'force-dynamic';

// POST { minutes } → 끝 시간 연장, 추가 요금 결제
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { minutes } = (await req.json()) as { minutes: number };
  const s = await prisma.bookingSession.findUnique({ where: { id: params.id }, include: { spot: true } });
  if (!s || !s.end) return NextResponse.json({ error: '연장할 수 없는 이용권이에요' }, { status: 400 });
  const newEnd = toMin(s.end) + minutes;
  if (newEnd > toMin(s.allowedUntil)) {
    return NextResponse.json({ error: `${s.allowedUntil}까지만 연장할 수 있어요` }, { status: 409 });
  }
  const extra = Math.ceil(minutes / 30) * Math.round(s.spot.shortHourly / 2);
  const updated = await prisma.bookingSession.update({
    where: { id: s.id },
    data: { end: fromMin(newEnd), extraPaid: s.extraPaid + extra },
  });
  return NextResponse.json({ previousEnd: s.end, end: updated.end, extra, spotName: s.spot.name });
}
