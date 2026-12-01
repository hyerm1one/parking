'use client';

// T2-5 완료
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loading, Photo, StatusBar, Toast } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { DEMO_TODAY } from '@/lib/demo';
import { mdw } from '@/lib/format';
import type { BookingDTO, DestinationDTO } from '@/lib/types';

export default function ShortDone() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { reset, track } = useFlow();
  const [b, setB] = useState<BookingDTO | null>(null);
  const [dest, setDest] = useState<DestinationDTO | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    api<BookingDTO>(`/api/bookings/${id}`).then((x) => {
      setB(x);
      if (x.destinationId) api<DestinationDTO>(`/api/destinations/${x.destinationId}`).then(setDest);
    });
  }, [id]);

  if (!b) return (<div className="screen"><StatusBar /><Loading /></div>);
  const s = b.sessions[0];
  const day = s.date === DEMO_TODAY ? '오늘' : mdw(s.date);

  return (
    <div className="screen">
      <StatusBar />
      <div className="scroll pad" style={{ paddingTop: 24, paddingBottom: 24 }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--soft)', margin: '0 auto', display: 'grid', placeItems: 'center', fontSize: 26 }}>✓</div>
        <div className="h1" style={{ textAlign: 'center', fontSize: 21 }}>주차공간을 예약했어요</div>
        <div className="card mt16" style={{ overflow: 'hidden' }}>
          <div style={{ position: 'relative' }}>
            <span className="badge dark" style={{ position: 'absolute', left: 10, top: 10, zIndex: 1 }}>예약 완료</span>
            <Photo label="입구 사진" h={140} style={{ borderRadius: 0 }} />
          </div>
          <div style={{ background: 'var(--ink)', color: '#fff', padding: '12px 14px' }}>
            <b>{s.spot.name}</b>
            <div style={{ fontSize: 12, opacity: 0.75 }}>{dest?.name ?? ''} 입구까지 도보 {s.walkMin}분</div>
          </div>
          <div style={{ padding: '12px 14px' }} className="col gap8">
            <div className="between"><span className="muted">입차</span><b>{day} {s.entry}</b></div>
            <div className="between"><span className="muted">출차</span><b>{s.end ? `${s.end} (미리 정함)` : `자동 · 최대 ${s.allowedUntil}`}</b></div>
            <div className="between"><span className="muted">방문 차량 등록</span><b>{b.vehiclePlate} · 예약됨</b></div>
          </div>
        </div>

        <Link href={`/short/backup/${b.id}`} className="box mt16 between" onClick={() => track('open_backup')}>
          <div>
            <b style={{ fontSize: 15 }}>백업 자리 잡아두기</b>
            <div className="cap">원래 자리가 막혀 있을 때 바로 옮길 자리</div>
          </div>
          <span className="cap" style={{ fontWeight: 700 }}>
            {b.backups?.length ? `${b.backups.length}곳 선택됨` : '선택 안 함'} ›
          </span>
        </Link>
      </div>
      <div className="bottom plain col gap8">
        <button className="btn btn-primary" onClick={() => { track('start_navigation'); setToast('길 안내를 시작해요 (UT용 데모)'); }}>길 안내 시작</button>
        <button className="btn btn-secondary" onClick={() => { reset(); router.push('/'); }}>홈 화면으로</button>
      </div>
      <Toast text={toast} onDone={() => setToast(null)} />
    </div>
  );
}
