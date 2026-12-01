import type { Destination, DestinationSpot, Spot, Booking, BookingSession } from '@prisma/client';
import { prisma } from './prisma';
import type { Availability, BookingDTO, DestinationDTO, NearSpot, RecurringSpot, SpotDTO, Scene } from './types';

export function spotDTO(s: Spot): SpotDTO {
  return {
    id: s.id,
    name: s.name,
    ground: s.ground,
    floorLabel: s.floorLabel,
    shortHourly: s.shortHourly,
    regularHourly: s.regularHourly,
    unitMin: s.unitMin,
    dayMax: s.dayMax,
    regularDayMax: s.regularDayMax,
    carFit: s.carFit as SpotDTO['carFit'],
    fitNote: s.fitNote,
    rampWidth: s.rampWidth,
    spaceSize: s.spaceSize,
    heightLimit: s.heightLimit,
    oneWay: s.oneWay,
    charger: s.charger,
    nightOut: s.nightOut,
    rule: s.rule,
    access: s.access as SpotDTO['access'],
    photoDate: s.photoDate,
    maxUntil: s.maxUntil,
    scenes: s.scenes as unknown as Scene[],
  };
}

export function nearDTO(ds: DestinationSpot & { spot: Spot }): NearSpot {
  return {
    ...spotDTO(ds.spot),
    walkMin: ds.walkMin,
    driveMin: ds.driveMin,
    mockX: ds.mockX,
    mockY: ds.mockY,
    lat: ds.lat,
    lng: ds.lng,
  };
}

export function destDTO(d: Destination): DestinationDTO {
  return {
    id: d.id,
    name: d.name,
    address: d.address,
    distanceKm: d.distanceKm,
    lat: d.lat,
    lng: d.lng,
    mockX: d.mockX,
    mockY: d.mockY,
    entranceLabel: d.entranceLabel,
    recentNote: d.recentNote,
  };
}

export function allowedUntil(s: Spot, date: string) {
  const o = (s.untilOverride ?? {}) as Record<string, string>;
  return o[date] ?? s.allowedUntil;
}

export function isBlocked(s: Spot, date: string, allDates: string[]) {
  const sorted = [...allDates].sort();
  return s.blockedDates.includes(date) || (s.blockLastSession && sorted.length > 1 && date === sorted[sorted.length - 1]);
}

export function availabilityFor(s: Spot, dates: string[]): Availability[] {
  return dates.map((date) => ({ date, ok: !isBlocked(s, date, dates), allowedUntil: allowedUntil(s, date) }));
}

export async function nearSpots(destId: string) {
  const rows = await prisma.destinationSpot.findMany({ where: { destinationId: destId }, include: { spot: true } });
  return rows;
}

export async function recurringSearch(destId: string, dates: string[]): Promise<RecurringSpot[]> {
  const rows = await nearSpots(destId);
  return rows.map((r) => {
    const availability = availabilityFor(r.spot, dates);
    return { ...nearDTO(r), availability, okCount: availability.filter((a) => a.ok).length };
  });
}

export function bookingDTO(b: Booking & { sessions: (BookingSession & { spot: Spot })[] }): BookingDTO {
  return {
    id: b.id,
    kind: b.kind as BookingDTO['kind'],
    title: b.title,
    destinationId: b.destinationId,
    vehiclePlate: b.vehiclePlate,
    payment: b.payment,
    endMode: b.endMode,
    backups: (b.backups as BookingDTO['backups']) ?? null,
    createdAt: b.createdAt.toISOString(),
    sessions: [...b.sessions]
      .sort((a, c) => a.seq - c.seq)
      .map((s) => ({
        id: s.id,
        seq: s.seq,
        date: s.date,
        entry: s.entry,
        end: s.end,
        allowedUntil: s.allowedUntil,
        walkMin: s.walkMin,
        hourly: s.hourly,
        dayMax: s.dayMax,
        isSubstitute: s.isSubstitute,
        status: s.status,
        prepaid: s.prepaid,
        extraPaid: s.extraPaid,
        endedAt: s.endedAt,
        actualFee: s.actualFee,
        refund: s.refund,
        spot: spotDTO(s.spot),
      })),
  };
}

export async function getBooking(id: string) {
  const b = await prisma.booking.findUnique({ where: { id }, include: { sessions: { include: { spot: true } } } });
  return b ? bookingDTO(b) : null;
}

/** 이용 중 데모(E·R 시나리오)용 예약을 참가자별로 하나 만든다 */
export async function ensureDemoActive(participantId: string) {
  const existing = await prisma.booking.findFirst({ where: { participantId, kind: 'DEMO_ACTIVE' } });
  if (existing) return existing.id;
  const b = await prisma.booking.create({
    data: {
      participantId,
      kind: 'DEMO_ACTIVE',
      title: '이용 중',
      destinationId: 'cafe',
      vehiclePlate: '12가 3456',
      payment: '카드 ****1234',
      endMode: 'fixed',
      sessions: {
        create: {
          spotId: 'bigroad',
          seq: 1,
          date: '2026-11-27',
          entry: '18:15',
          end: '21:30',
          allowedUntil: '23:00',
          walkMin: 3,
          hourly: 1500,
          dayMax: 18000,
          status: 'ACTIVE',
          prepaid: 5850,
        },
      },
    },
  });
  return b.id;
}
