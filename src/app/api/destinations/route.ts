import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { destDTO } from '@/lib/server';

export const dynamic = 'force-dynamic';

// GET /api/destinations?q=신촌  |  ?recent=1
export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get('q')?.trim() ?? '';
  if (url.searchParams.get('recent')) {
    const rows = await prisma.destination.findMany({ where: { recentOrder: { not: null } }, orderBy: { recentOrder: 'asc' } });
    return NextResponse.json(rows.map(destDTO));
  }
  const rows = await prisma.destination.findMany({
    where: q ? { OR: [{ name: { contains: q } }, { address: { contains: q } }] } : undefined,
    orderBy: { distanceKm: 'asc' },
  });
  return NextResponse.json(rows.map(destDTO));
}
