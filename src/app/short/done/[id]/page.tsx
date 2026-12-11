'use client';

// A5 예약 완료 (원래 T2-5)
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DoneIcon, HeroCard, Icon, Loading, StatusBar, TimeBox, Toast } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { DEMO_TODAY } from '@/lib/demo';
import { mdw } from '@/lib/format';
import type { BookingDTO, DestinationDTO } from '@/lib/types';

export default function ShortDone() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { reset, track, setRecurring } = useFlow();
  const [b, setB] = useState<BookingDTO | null>(null);
  const [dest, setDest] = useState<DestinationDTO | null>(null);
  const [toast, setToast] = useState<string | null>(null);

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
  const s = b.sessions[0];
  const day = s.date === DEMO_TODAY ? '오늘' : mdw(s.date);

  return (
    <div className="screen">
      <StatusBar />
      <div className="scroll pad col gap20" style={{ paddingTop: 40, paddingBottom: 24 }}>
        <div className="col gap16" style={{ alignItems: 'center' }}>
          <DoneIcon />
          <p className="h1">주차 예약이 완료됐어요</p>
        </div>
        <div className="col gap10">
          <HeroCard spotId={s.spot.id} name={s.spot.name} sub={`${dest?.entranceLabel ?? '목적지'}까지 도보 ${s.walkMin}분`} />
          <div className="row" style={{ gap: 10 }}>
            <TimeBox label="입차 시간" value={`${day} ${s.entry}`} />
            <TimeBox label="출차 시간" value={s.end ? `${s.end}` : `최대 ${s.allowedUntil}`} />
          </div>
          <Link href={`/short/backup/${b.id}`} className="box row" style={{ gap: 10 }} onClick={() => track('open_backup')}>
            <div className="col gap4 grow">
              <span className="t16">예비 주차 공간 확보</span>
              <span className="l14">못 들어가면 바로 옮겨드려요. 안 쓰면 무료예요</span>
            </div>
            <span className="link">
              {b.backups?.length ? `${b.backups.length}곳` : '선택'} <Icon name="chevron-right" size={18} />
            </span>
          </Link>
          <button
            className="col gap10"
            style={{ background: 'var(--orange50)', borderRadius: 8, padding: 16, textAlign: 'left' }}
            onClick={() => {
              track('short_to_recurring', { spotId: s.spot.id });
              setRecurring({ destId: b.destinationId ?? 'severance', title: dest?.name ?? '자주 가는 곳', spotId: null, substitutes: {}, skipDates: [], allowSubstitute: false, sessions: [] });
              router.push('/recurring');
            }}
          >
            <div className="col gap4">
              <span className="t16">이곳에 자주 방문하시나요?</span>
              <span className="l14">이 공간을 정기 예약하면 시간당 300원 할인돼요</span>
            </div>
            <span className="row" style={{ gap: 2, color: 'var(--orange)', fontSize: 14, fontWeight: 600 }}>
              이 공간으로 정기 예약하기 <Icon name="chevron-right-orange" size={18} />
            </span>
          </button>
        </div>
      </div>
      <div className="bottom split">
        <button
          className="btn btn-secondary"
          onClick={() => {
            reset();
            router.push('/');
          }}
        >
          홈 화면으로
        </button>
        <button
          className="btn btn-primary"
          onClick={() => {
            track('start_navigation');
            setToast('길 안내를 시작해요 (UT용 데모)');
          }}
        >
          길 안내 시작
        </button>
      </div>
      <Toast text={toast} onDone={() => setToast(null)} />
    </div>
  );
}
