import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { destDTO } from '@/lib/server';

export const dynamic = 'force-dynamic';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const d = await prisma.destination.findUnique({ where: { id: params.id } });
  if (!d) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json(destDTO(d));
}
