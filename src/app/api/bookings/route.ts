import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { allowedUntil, getBooking, isBlocked } from '@/lib/server';
import { entryTime, fromMin, toMin } from '@/lib/format';
import { VEHICLE } from '@/lib/demo';
import type { SessionInput } from '@/lib/types';

export const dynamic = 'force-dynamic';

type ShortBody = {
  kind: 'SHORT';
  participantId: string;
  destId: string;
  spotId: string;
  date: string;
  start: string;
  durationMin: number | null;
  endMode: 'open' | 'fixed';
};
type RecurringBody = {
  kind: 'RECURRING';
  participantId: string;
  title: string;
  destId: string;
  spotId: string;
  sessions: SessionInput[];
  substitutes: Record<string, string>;
  skipDates: string[];
  payment: string;
};

export async function POST(req: Request) {
  const body = (await req.json()) as ShortBody | RecurringBody;
  if (!body.participantId) return NextResponse.json({ error: 'participantId 필요' }, { status: 400 });

  if (body.kind === 'SHORT') {
    const row = await prisma.destinationSpot.findUnique({
      where: { destinationId_spotId: { destinationId: body.destId, spotId: body.spotId } },
      include: { spot: true },
    });
    if (!row) return NextResponse.json({ error: '자리를 찾을 수 없어요' }, { status: 404 });
    const end =
      body.endMode === 'fixed' && body.durationMin
        ? fromMin(Math.min(toMin(body.start) + body.durationMin, toMin(row.spot.maxUntil)))
        : null;
    const b = await prisma.booking.create({
      data: {
        participantId: body.participantId,
        kind: 'SHORT',
        title: null,
        destinationId: body.destId,
        vehiclePlate: VEHICLE.plate,
        payment: '출차 때 자동 결제',
        endMode: body.endMode,
        sessions: {
          create: {
            spotId: body.spotId,
            seq: 1,
            date: body.date,
            entry: body.start,
            end,
            allowedUntil: row.spot.maxUntil,
            walkMin: row.walkMin,
            hourly: row.spot.shortHourly,
            dayMax: row.spot.dayMax,
          },
        },
      },
    });
    return NextResponse.json(await getBooking(b.id));
  }

  if (body.kind === 'RECURRING') {
    const dates = body.sessions.map((s) => s.date);
    const used = body.sessions.filter((s) => !body.skipDates.includes(s.date));
    if (used.length === 0) return NextResponse.json({ error: '예약할 회차가 없어요' }, { status: 400 });
    const spotIds = Array.from(new Set([body.spotId, ...Object.values(body.substitutes ?? {})]));
    const rows = await prisma.destinationSpot.findMany({
      where: { destinationId: body.destId, spotId: { in: spotIds } },
      include: { spot: true },
    });
    const byId = new Map(rows.map((r) => [r.spotId, r]));
    const creates = [];
    let seq = 0;
    for (const s of [...used].sort((a, b) => a.date.localeCompare(b.date))) {
      const sub = body.substitutes?.[s.date];
      const spotId = sub ?? body.spotId;
      const r = byId.get(spotId);
      if (!r) return NextResponse.json({ error: `자리 ${spotId}를 찾을 수 없어요` }, { status: 404 });
      if (isBlocked(r.spot, s.date, dates)) {
        return NextResponse.json({ error: `${s.date}에는 ${r.spot.name}이 비어 있지 않아요` }, { status: 409 });
      }
      creates.push({
        spotId,
        seq: ++seq,
        date: s.date,
        entry: s.appointment ? entryTime(s.start, r.walkMin) : s.start,
        end: s.end ?? null,
        allowedUntil: s.end ?? allowedUntil(r.spot, s.date),
        walkMin: r.walkMin,
        hourly: r.spot.regularHourly,
        dayMax: r.spot.regularDayMax,
        isSubstitute: Boolean(sub && sub !== body.spotId),
      });
    }
    const b = await prisma.booking.create({
      data: {
        participantId: body.participantId,
        kind: 'RECURRING',
        title: body.title,
        destinationId: body.destId,
        vehiclePlate: VEHICLE.plate,
        payment: body.payment,
        endMode: 'open',
        sessions: { create: creates },
      },
    });
    return NextResponse.json(await getBooking(b.id));
  }

  return NextResponse.json({ error: 'kind가 올바르지 않아요' }, { status: 400 });
}
