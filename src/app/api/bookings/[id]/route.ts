import { NextResponse } from 'next/server';
import { getBooking } from '@/lib/server';

export const dynamic = 'force-dynamic';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const b = await getBooking(params.id);
  if (!b) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json(b);
}
