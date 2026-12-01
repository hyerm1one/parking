import { NextResponse } from 'next/server';
import { recurringSearch } from '@/lib/server';

export const dynamic = 'force-dynamic';

// POST { destId, dates[] } → 자리별 회차 가능 여부
export async function POST(req: Request) {
  const { destId, dates } = (await req.json()) as { destId: string; dates: string[] };
  if (!destId || !Array.isArray(dates) || dates.length === 0) {
    return NextResponse.json({ error: 'destId, dates 필요' }, { status: 400 });
  }
  return NextResponse.json(await recurringSearch(destId, dates));
}
