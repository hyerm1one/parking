import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getBooking } from '@/lib/server';

export const dynamic = 'force-dynamic';

// POST { spotIds[] } → 백업 자리 저장 (최대 2곳)
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const { spotIds } = (await req.json()) as { spotIds: string[] };
  const spots = await prisma.spot.findMany({ where: { id: { in: (spotIds ?? []).slice(0, 2) } } });
  await prisma.booking.update({
    where: { id: params.id },
    data: { backups: spots.map((s) => ({ spotId: s.id, name: s.name })) },
  });
  return NextResponse.json(await getBooking(params.id));
}
