'use client';

// T1-4-A / T1-4-B 완료
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loading, Photo, StatusBar } from '@/components/ui';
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

  if (!b) return (<div className="screen"><StatusBar /><Loading /></div>);

  const groups: { spotName: string; walk: number; rows: BookingSessionDTO[] }[] = [];
  for (const s of b.sessions) {
    const last = groups[groups.length - 1];
    if (last && last.spotName === s.spot.name) last.rows.push(s);
    else groups.push({ spotName: s.spot.name, walk: s.walkMin, rows: [s] });
  }

  return (
    <div className="screen">
      <StatusBar />
      <div className="scroll pad" style={{ paddingTop: 24, paddingBottom: 24 }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--soft)', margin: '0 auto', display: 'grid', placeItems: 'center', fontSize: 26 }}>✓</div>
        <div className="h1" style={{ textAlign: 'center', fontSize: 21 }}>총 {b.sessions.length}회차를 예약했어요</div>
        {b.sessions.some((s) => s.isSubstitute) && (
          <div className="cap" style={{ textAlign: 'center' }}>대체 회차는 하루 전에 한 번 더 알려 드려요</div>
        )}
        {groups.map((g, gi) => (
          <div key={gi} className="mt16">
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ position: 'relative' }}>
                <span className="badge dark" style={{ position: 'absolute', left: 10, top: 10, zIndex: 1 }}>예약 완료</span>
                {g.rows[0].isSubstitute && <span className="badge orange" style={{ position: 'absolute', left: 78, top: 10, zIndex: 1 }}>대체 자리</span>}
                <Photo label="입구 사진" h={110} style={{ borderRadius: 0 }} />
              </div>
              <div style={{ background: 'var(--ink)', color: '#fff', padding: '12px 14px' }}>
                <b>{g.spotName}</b>
                <div style={{ fontSize: 12, opacity: 0.75 }}>{dest?.name ?? ''} 도보 {g.walk}분</div>
              </div>
            </div>
            <div className="col gap8 mt8">
              {g.rows.map((s) => (
                <div key={s.id} className="card row" style={{ padding: '10px 14px', fontSize: 14 }}>
                  <b style={{ width: 48 }}>{s.seq}회차</b>
                  <span>{md(s.date)} · {s.entry} 입차</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="bottom plain col gap8">
        <button className="btn btn-secondary" onClick={() => { track('open_tickets', { from: 'done' }); router.push('/tickets'); }}>이용권 보기</button>
        <button className="btn btn-primary" onClick={() => { reset(); router.push('/'); }}>확인</button>
      </div>
    </div>
  );
}
