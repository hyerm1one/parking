'use client';

// A2 · B2 · B3′-1 공통: 상단 검색 알약 + 필터 칩 + 지도 + 아래 카드 시트
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import MapView, { type MapPin } from './MapView';
import { Icon, StatusBar } from './ui';
import { photosOf } from '@/lib/photos';
import { won } from '@/lib/format';

export function SearchPill({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  const router = useRouter();
  return (
    <div className="row" style={{ background: 'var(--soft)', border: '1px solid var(--bd)', borderRadius: 8, height: 52, padding: '0 14px', gap: 8, filter: 'drop-shadow(0 0 8px rgba(0,0,0,.13))' }}>
      <button onClick={() => router.back()} aria-label="뒤로">
        <Icon name="back" />
      </button>
      <div className="grow t16" style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{children}</div>
      {right}
    </div>
  );
}

export function ResultsShell({ top, pins, onPinClick, sheet }: { top: React.ReactNode; pins: MapPin[]; onPinClick?: (id: string) => void; sheet: React.ReactNode }) {
  return (
    <div className="screen" style={{ background: 'var(--map)' }}>
      <StatusBar />
      <div className="col gap8" style={{ padding: '6px 20px 8px', position: 'relative', zIndex: 6 }}>{top}</div>
      <MapView pins={pins} onPinClick={onPinClick} style={{ flex: 1, minHeight: 160 }} />
      <div className="sheet" style={{ padding: '10px 0 calc(28px + env(safe-area-inset-bottom)) 20px', flex: 'none' }}>
        <span className="grabber" style={{ marginBottom: 14 }} />
        {sheet}
      </div>
    </div>
  );
}

/** 자리 카드 캐러셀: 선택이 바뀌면 그 카드로 스크롤 */
export function Carousel({ ids, selected, children }: { ids: string[]; selected: string | null; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!selected || !ref.current) return;
    const i = ids.indexOf(selected);
    const el = ref.current.children[i] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
  }, [selected, ids]);
  const idx = Math.max(0, ids.indexOf(selected ?? ''));
  return (
    <>
      <div className="carousel" ref={ref}>
        {children}
      </div>
      {ids.length > 1 && (
        <div className="page-dots" style={{ paddingRight: 20 }}>
          {ids.slice(0, 6).map((id, i) => (
            <i key={id} className={i === Math.min(idx, 5) ? 'on' : ''} />
          ))}
        </div>
      )}
    </>
  );
}

/** 카드 안 "도보 N분 · 시간당 X원 · 📍 이름" */
export function ArrivalHead({ walkMin, hourly, name, right }: { walkMin: number; hourly?: number; name: string; right?: React.ReactNode }) {
  return (
    <div className="col gap4">
      <div className="row" style={{ gap: 4 }}>
        <span className="h2 grow">도보 {walkMin}분</span>
        <span className="cap" style={{ color: 'var(--g9)' }}>{right ?? (hourly ? `시간당 ${won(hourly)}` : '')}</span>
      </div>
      <div className="row" style={{ gap: 4 }}>
        <Icon name="location-on" size={18} />
        <span className="b14">{name}</span>
      </div>
    </div>
  );
}

export function chargerTag(charger: string | null) {
  if (!charger) return null;
  return charger.includes('급속') ? '급속 충전' : '완속 충전';
}

export function cardPhoto(spotId: string) {
  return photosOf(spotId).card;
}
