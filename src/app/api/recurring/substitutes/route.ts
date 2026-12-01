import { NextResponse } from 'next/server';
import { recurringSearch } from '@/lib/server';

export const dynamic = 'force-dynamic';

// POST { destId, dates[], date, excludeSpotId }
// → oneDay: 그 회차만 가능한 대체 자리 / allDates: 모든 회차가 가능한 자리
export async function POST(req: Request) {
  const { destId, dates, date, excludeSpotId } = (await req.json()) as {
    destId: string;
    dates: string[];
    date: string;
    excludeSpotId: string;
  };
  const all = await recurringSearch(destId, dates);
  // 추천 순서: 내 차가 여유 있게 들어가는 자리 먼저, 그다음 도보 시간
  const fitRank = (f: string) => (f === 'ok' ? 0 : f === 'tight' ? 1 : 2);
  const others = all
    .filter((s) => s.id !== excludeSpotId)
    .sort((a, b) => fitRank(a.carFit) - fitRank(b.carFit) || a.walkMin - b.walkMin);
  const oneDay = others.filter((s) => s.availability.find((a) => a.date === date)?.ok);
  const allDates = others.filter((s) => s.okCount === dates.length);
  return NextResponse.json({ oneDay, allDates });
}
