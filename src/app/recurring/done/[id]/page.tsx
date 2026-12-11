'use client';

// B5 / B5′ 정기 주차 예약 완료
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DoneIcon, HeroCard, Loading, Meta, StatusBar } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { md } from '@/lib/format';
import type { BookingDTO, BookingSessionDTO, DestinationDTO } from '@/lib/types';

export default function RecurringDone() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { reset, track } = useFlow();
  const [b, setB] = useState<BookingDTO | null>(null);
  const [dest, setDest] = useState<DestinationDTO | null>(null);

  useEffect(() => {
    api<BookingDTO>(`/api/bookings/${id}`).then((x) => {
      setB(x);
      if (x.destinationId) api<DestinationDTO>(`/api/destinations/${x.destinationId}`).then(setDest);
    });
  }, [id]);

  if (!b)
    return (
      <div className="screen">
        <StatusBar />
        <Loading />
      </div>
    );

  const groups: { spotId: string; spotName: string; walk: number; rows: BookingSessionDTO[] }[] = [];
  for (const s of b.sessions) {
    const g = groups.find((x) => x.spotId === s.spot.id);
    if (g) g.rows.push(s);
    else groups.push({ spotId: s.spot.id, spotName: s.spot.name, walk: s.walkMin, rows: [s] });
  }

  return (
    <div className="screen">
      <StatusBar />
      <div className="scroll pad col gap20" style={{ paddingTop: 40, paddingBottom: 24 }}>
        <div className="col gap16" style={{ alignItems: 'center' }}>
          <DoneIcon />
          <p className="h1">정기 주차 예약이 완료됐어요</p>
        </div>
        {groups.map((g) => (
          <div key={g.spotId} className="col gap8">
            <HeroCard spotId={g.spotId} name={g.spotName} sub={`${dest?.name ?? ''} 도보 ${g.walk}분`} h={groups.length > 1 ? 220 : 300} />
            {g.rows.map((s) => (
              <div key={s.id} className="row" style={{ background: 'var(--grouped)', borderRadius: 8, padding: '12px 16px', gap: 12 }}>
                <span className="t14" style={{ width: 44 }}>{s.seq}회차</span>
                <Meta className="b14" items={[md(s.date), `${s.entry} 입차`]} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="bottom split">
        <button
          className="btn btn-secondary"
          onClick={() => {
            track('open_tickets', { from: 'done' });
            router.push(`/tickets?new=${b.id}`);
          }}
        >
          예약 내역 보기
        </button>
        <button
          className="btn btn-primary"
          onClick={() => {
            reset();
            router.push('/');
          }}
        >
          확인
        </button>
      </div>
    </div>
  );
}
