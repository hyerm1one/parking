import { NextResponse } from 'next/server';
import { nearDTO, nearSpots } from '@/lib/server';

export const dynamic = 'force-dynamic';

// 단기 검색 결과: 목적지 주변 자리
export async function GET(_: Request, { params }: { params: { id: string } }) {
  const rows = await nearSpots(params.id);
  return NextResponse.json(rows.map(nearDTO));
}
