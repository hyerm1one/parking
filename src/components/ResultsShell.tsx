'use client';

// A2 · B2 · B3′-1 공통: 상단 검색 알약 + 필터 칩 + 지도 + 아래 카드 시트
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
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

/** 지도 + 끌어내릴 수 있는 바텀 시트. 손잡이를 내리면 카드가 접히고 지도가 넓어진다 */
export function ResultsShell({ top, pins, onPinClick, header, sheet }: { top: React.ReactNode; pins: MapPin[]; onPinClick?: (id: string) => void; header?: React.ReactNode; sheet: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [dy, setDy] = useState(0);
  const start = useRef<number | null>(null);
  const moved = useRef(false);

  const onDown = (e: React.PointerEvent) => {
    start.current = e.clientY;
    moved.current = false;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (start.current === null) return;
    const d = e.clientY - start.current;
    if (Math.abs(d) > 4) moved.current = true;
    setDy(collapsed ? Math.min(0, Math.max(-200, d)) : Math.max(0, Math.min(300, d)));
  };
  const onUp = () => {
    if (start.current === null) return;
    start.current = null;
    if (!moved.current) setCollapsed((c) => !c); // 손잡이 탭 = 접기/펼치기
    else if (!collapsed && dy > 50) setCollapsed(true);
    else if (collapsed && dy < -40) setCollapsed(false);
    setDy(0);
  };

  return (
    <div className="screen" style={{ background: 'var(--map)' }}>
      <StatusBar />
      <div className="col gap8" style={{ padding: '6px 20px 8px', position: 'relative', zIndex: 6 }}>{top}</div>
      <MapView pins={pins} onPinClick={(id) => { onPinClick?.(id); if (id !== 'dest') setCollapsed(false); }} style={{ flex: 1, minHeight: 160 }} />
      <div
        className="sheet"
        style={{
          padding: `0 0 calc(${collapsed ? 16 : 28}px + env(safe-area-inset-bottom)) 20px`,
          flex: 'none',
          transform: dy > 0 ? `translateY(${dy}px)` : undefined,
          transition: dy ? 'none' : 'transform .2s ease',
        }}
      >
        <div className="handle" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} aria-label={collapsed ? '목록 펼치기' : '목록 접기'} role="button">
          <span className="grabber" style={{ marginTop: 10 }} />
        </div>
        {header && <div style={{ paddingRight: 20, marginBottom: collapsed ? 0 : 16 }}>{header}</div>}
        <div className="sheet-body" style={{ maxHeight: collapsed ? 0 : 600, opacity: collapsed ? 0 : 1 }}>
          {sheet}
        </div>
      </div>
    </div>
  );
}

/** 자리 카드 캐러셀: 핀을 누르면 그 카드로 스크롤, 카드를 넘기면 선택(파란 테두리·핀)이 따라 바뀐다 */
export function Carousel({ ids, selected, onSelect, children }: { ids: string[]; selected: string | null; onSelect?: (id: string) => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const fromScroll = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!selected || !ref.current) return;
    if (fromScroll.current) {
      fromScroll.current = false;
      return;
    }
    const i = ids.indexOf(selected);
    const el = ref.current.children[i] as HTMLElement | undefined;
    if (el) ref.current.scrollTo({ left: el.offsetLeft - ref.current.offsetLeft, behavior: 'smooth' });
  }, [selected, ids]);

  const onScroll = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const box = ref.current;
      if (!box || !onSelect) return;
      const kids = [...box.children] as HTMLElement[];
      let best = 0;
      let bestD = Infinity;
      kids.forEach((k, i) => {
        const d = Math.abs(k.offsetLeft - box.offsetLeft - box.scrollLeft);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      // 끝까지 넘겼으면 마지막 카드
      if (box.scrollLeft + box.clientWidth >= box.scrollWidth - 4) best = kids.length - 1;
      const id = ids[best];
      if (id && id !== selected) {
        fromScroll.current = true;
        onSelect(id);
      }
    }, 90);
  };

  const idx = Math.max(0, ids.indexOf(selected ?? ''));
  return (
    <>
      <div className="carousel" ref={ref} onScroll={onScroll} style={{ position: 'relative' }}>
        {children}
      </div>
      {ids.length > 1 && (
        <div className="page-dots" style={{ paddingRight: 20 }}>
          {ids.map((id, i) => (
            <i key={id} className={i === idx ? 'on' : ''} />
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
