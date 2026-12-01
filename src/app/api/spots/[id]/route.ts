import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { nearDTO, spotDTO } from '@/lib/server';

export const dynamic = 'force-dynamic';

// GET /api/spots/:id?dest=cafe  → 목적지 기준 도보 시간 포함
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const dest = new URL(req.url).searchParams.get('dest');
  if (dest) {
    const row = await prisma.destinationSpot.findUnique({
      where: { destinationId_spotId: { destinationId: dest, spotId: params.id } },
      include: { spot: true },
    });
    if (row) return NextResponse.json(nearDTO(row));
  }
  const s = await prisma.spot.findUnique({ where: { id: params.id } });
  if (!s) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json({ ...spotDTO(s), walkMin: 0, driveMin: 0, mockX: 50, mockY: 50, lat: 0, lng: 0 });
}
