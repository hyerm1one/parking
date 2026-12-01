'use client';

// H-a 홈 기본 / H-b 시트 올림 (최근 목적지)
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import MapView, { type MapPin } from '@/components/MapView';
import { StatusBar } from '@/components/ui';
import TabBar from '@/components/TabBar';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import type { DestinationDTO } from '@/lib/types';

const HOME_PINS: MapPin[] = [
  { id: 'p2', label: '도보 2분', x: 60, y: 30, lat: 37.5577, lng: 126.9373 },
  { id: 'p3', label: '도보 3분', x: 46, y: 58, lat: 37.5566, lng: 126.9366 },
  { id: 'p4', label: '도보 4분 · 정기 가능', x: 26, y: 42, lat: 37.5572, lng: 126.9351 },
  { id: 'p5', label: '도보 5분', x: 74, y: 70, lat: 37.5561, lng: 126.938 },
  { id: 'p7', label: '도보 7분', x: 82, y: 22, lat: 37.558, lng: 126.939 },
  { id: 'me', label: '현재 위치', x: 50, y: 66, lat: 37.5564, lng: 126.9368, variant: 'me' },
];

export default function Home() {
  const router = useRouter();
  const { setShort, setRecurring, track } = useFlow();
  const [expanded, setExpanded] = useState(false);
  const [recent, setRecent] = useState<DestinationDTO[]>([]);

  useEffect(() => {
    api<DestinationDTO[]>('/api/destinations?recent=1').then(setRecent).catch(() => setRecent([]));
  }, []);

  const startRecurring = (destId?: string, title?: string) => {
    track('start_recurring', { from: destId ? 'recent' : 'sheet' });
    setRecurring({ destId: destId ?? 'severance', title: title ?? '세브란스 외래', spotId: null, substitutes: {}, skipDates: [], allowSubstitute: false });
    router.push('/recurring');
  };

  return (
    <div className="screen">
      <MapView pins={HOME_PINS} style={{ position: 'absolute', inset: 0 }} />
      <StatusBar overlay />
      <div style={{ position: 'relative', zIndex: 6, padding: '12px 20px 0' }} className="home-top">
        <div className="between">
          <span className="badge soft" style={{ height: 26, padding: '0 14px', borderRadius: 8, background: '#fff' }}>로고</span>
          <Link href="/ut" aria-label="프로필" style={{ width: 32, height: 32, borderRadius: '50%', background: '#fff', display: 'block' }} />
        </div>
        <button className="card" style={{ width: '100%', textAlign: 'left', padding: '18px 18px 10px', marginTop: 14, border: 0, boxShadow: '0 2px 10px rgba(0,0,0,.08)' }} onClick={() => router.push('/search')}>
          <div className="h2" style={{ fontSize: 21 }}>어디로 가세요?</div>
          <div className="row mt12" style={{ fontSize: 14 }}>
            <span className="muted" style={{ width: 36 }}>출발</span>
            <b>현재 위치</b>
          </div>
          <div className="divider" style={{ margin: '12px 0' }} />
          <div className="row" style={{ fontSize: 14, paddingBottom: 6 }}>
            <span className="muted" style={{ width: 36 }}>도착</span>
            <span className="faint grow">목적지를 검색하세요</span>
            <span style={{ fontSize: 18 }}>⌕</span>
          </div>
        </button>
      </div>

      <div style={{ flex: 1 }} />

      <div className="sheet" style={{ paddingBottom: 4 }}>
        <button className="grabber" style={{ display: 'block' }} aria-label={expanded ? '시트 내리기' : '시트 올리기'} onClick={() => setExpanded((e) => !e)} />
        <div className="pad" style={{ paddingTop: 10 }}>
          <button className="between" style={{ width: '100%', textAlign: 'left' }} onClick={() => startRecurring()}>
            <div>
              <div className="h3" style={{ fontSize: 17 }}>정기 이용권 만들기</div>
              <div className="cap mt8" style={{ fontSize: 11 }}>같은 자리를 여러 번 예약하거나, 캘린더 일정을 불러와 자동으로 예약할 수 있어요.</div>
            </div>
            <span style={{ fontSize: 22 }}>›</span>
          </button>
          {!expanded ? (
            <button className="link mt12" style={{ display: 'block', margin: '14px auto 6px' }} onClick={() => setExpanded(true)}>
              최근 목적지 보기 ⌃
            </button>
          ) : (
            <>
              <div className="divider" />
              <div className="between">
                <b>최근 목적지</b>
                <span className="cap">최근 목적지 전체 보기 ›</span>
              </div>
              {recent.map((d) => (
                <div className="item" key={d.id}>
                  <span className="icon-box">핀</span>
                  <button
                    className="grow"
                    style={{ textAlign: 'left' }}
                    onClick={() => {
                      setShort({ destId: d.id, spotId: null });
                      track('select_destination', { destId: d.id, from: 'recent' });
                      router.push('/short/results');
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{d.name}</div>
                    <div className="cap" style={{ fontSize: 13 }}>{d.recentNote}</div>
                  </button>
                  {d.id === 'severance' ? (
                    <button className="badge dark" style={{ height: 26, borderRadius: 999, padding: '0 10px', fontSize: 12 }} onClick={() => startRecurring('severance', '세브란스 외래')}>
                      정기로 만들기
                    </button>
                  ) : (
                    <span className="faint">›</span>
                  )}
                </div>
              ))}
            </>
          )}
        </div>
      </div>
      <TabBar active="home" />
    </div>
  );
}
