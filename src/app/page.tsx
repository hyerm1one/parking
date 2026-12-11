'use client';

// H 홈 · 단기/정기 버튼
import { useRouter } from 'next/navigation';
import MapView, { type MapPin } from '@/components/MapView';
import { Icon, StatusBar } from '@/components/ui';
import TabBar from '@/components/TabBar';
import { useFlow } from '@/lib/flow';

const ll = (x: number, y: number) => ({ lat: +(37.5583 + (50 - y) * 0.00004).toFixed(6), lng: +(126.9368 + (x - 50) * 0.00005).toFixed(6) });
const HOME_PINS: MapPin[] = [
  { id: 'p1', price: '1,800원', tag: '정기 가능', x: 25, y: 54, ...ll(25, 54) },
  { id: 'p2', price: '1,500원', x: 63, y: 52, ...ll(63, 52) },
  { id: 'p3', price: '1,600원', x: 40, y: 63, ...ll(40, 63) },
  { id: 'p4', price: '1,400원', tag: '정기 가능', x: 25, y: 72, ...ll(25, 72) },
  { id: 'p5', price: '1,200원', x: 72, y: 70, ...ll(72, 70) },
  { id: 'me', x: 50, y: 65, ...ll(50, 65), variant: 'me' },
];

export default function Home() {
  const router = useRouter();
  const { setRecurring, setShort, track } = useFlow();

  const startRecurring = () => {
    track('start_recurring', { from: 'home_toggle' });
    setRecurring({ destId: 'severance', title: '세브란스 외래', spotId: null, substitutes: {}, skipDates: [], allowSubstitute: false, sessions: [] });
    router.push('/recurring');
  };
  const startShort = () => {
    track('start_short', { from: 'home_search' });
    setShort({ destId: null, spotId: null });
    router.push('/search');
  };

  return (
    <div className="screen" style={{ background: '#e2e2e2' }}>
      <MapView pins={HOME_PINS} style={{ position: 'absolute', inset: 0 }} />
      <div className="sheet" style={{ borderRadius: '0 0 16px 16px', boxShadow: '0 0 6px rgba(0,0,0,.13)', paddingBottom: 16 }}>
        <StatusBar />
        <div className="pad col gap12" style={{ paddingTop: 10 }}>
          <div style={{ position: 'relative', height: 48, display: 'flex', alignItems: 'center' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/wf/logo.svg" width={84} height={22} alt="P. Share" />
            <div className="seg bare" style={{ position: 'absolute', left: '50%', top: 0, transform: 'translateX(-50%)', background: '#f2f2f7', borderRadius: 999, padding: 4, gap: 2 }}>
              <button className="on" style={{ borderRadius: 999, padding: '10px 12px', height: 'auto', fontWeight: 600, boxShadow: '0 1px 3px rgba(0,0,0,.08)' }}>
                단기 주차
              </button>
              <button style={{ borderRadius: 999, padding: '10px 12px', height: 'auto', fontWeight: 600 }} onClick={startRecurring}>
                정기 주차
              </button>
            </div>
          </div>
          <div className="row" style={{ gap: 16 }}>
            <button
              onClick={startShort}
              className="row grow"
              style={{ background: '#e9e9e9', borderRadius: 8, height: 52, padding: '0 15px', gap: 6, textAlign: 'left' }}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
                <circle cx="8.5" cy="8.5" r="6" stroke="#6c6c6c" strokeWidth="1.8" />
                <path d="M13 13l4.5 4.5" stroke="#6c6c6c" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <span style={{ fontSize: 17, color: '#6c6c6c' }}>어디로 가세요?</span>
            </button>
            <button onClick={startShort} aria-label="음성 입력" style={{ width: 52, height: 52, borderRadius: 26, background: 'var(--blue500)', display: 'grid', placeItems: 'center', flex: 'none' }}>
              <Icon name="mic" size={26} />
            </button>
          </div>
        </div>
      </div>

      <div style={{ flex: 1 }} />
      <div style={{ position: 'relative', zIndex: 6, display: 'flex', justifyContent: 'flex-end', padding: '0 16px 24px' }}>
        <button aria-label="내 위치" style={{ width: 44, height: 44, borderRadius: 8, background: '#fff', border: '1px solid var(--bd)', display: 'grid', placeItems: 'center' }}>
          <Icon name="my-location" size={28} />
        </button>
      </div>
      <TabBar active="home" />
    </div>
  );
}
