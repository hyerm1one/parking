'use client';

// T2-2 검색 결과 (지도 + 카드)
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import MapView, { type MapPin } from '@/components/MapView';
import { Dropdown, FitBadge, Loading, Photo, SORTS, StatusBar, sortSpots, type SortKey } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { won } from '@/lib/format';
import type { DestinationDTO, NearSpot } from '@/lib/types';

const FILTERS = ['충전기', '지상/지하', '심야 출차'];

export default function ResultsPage() {
  const router = useRouter();
  const { ready, state, setShort, set, track } = useFlow();
  const destId = state.short.destId;
  const [dest, setDest] = useState<DestinationDTO | null>(null);
  const [spots, setSpots] = useState<NearSpot[] | null>(null);
  const [sort, setSort] = useState<SortKey>('입구까지 가까운 순');
  const [selected, setSelected] = useState<string | null>(null);
  const [listMode, setListMode] = useState(false);
  const [filters, setFilters] = useState<string[]>([]);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!ready) return;
    if (!destId) {
      router.replace('/search');
      return;
    }
    api<DestinationDTO>(`/api/destinations/${destId}`).then(setDest);
    api<NearSpot[]>(`/api/destinations/${destId}/spots`).then(setSpots);
  }, [ready, destId, router]);

  const shown = useMemo(() => {
    if (!spots) return [];
    let l = spots;
    if (filters.includes('충전기')) l = l.filter((s) => s.charger);
    if (filters.includes('심야 출차')) l = l.filter((s) => s.nightOut.includes('24'));
    return sortSpots(l, sort, (s) => s.shortHourly);
  }, [spots, sort, filters]);

  const pins: MapPin[] = dest
    ? [
        { id: 'dest', label: dest.entranceLabel, x: dest.mockX, y: dest.mockY, lat: dest.lat, lng: dest.lng, variant: 'dest' },
        ...shown.map((s) => ({ id: s.id, label: `${s.walkMin}분`, x: s.mockX, y: s.mockY, lat: s.lat, lng: s.lng, variant: s.id === selected ? ('selected' as const) : ('default' as const) })),
      ]
    : [];

  const open = (id: string) => {
    track('open_spot', { spotId: id, sort });
    setShort({ spotId: id });
    set({ lastViewedSpot: id });
    router.push(`/spots/${id}`);
  };

  const focusPin = (id: string) => {
    if (id === 'dest') return;
    setSelected(id);
    track('tap_pin', { spotId: id });
    cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
  };

  const card = (s: NearSpot, wide = false) => (
    <button
      key={s.id}
      ref={(el) => {
        cardRefs.current[s.id] = el;
      }}
      className={`card${selected === s.id ? ' selected' : ''}`}
      style={{ textAlign: 'left', overflow: 'hidden', width: wide ? '100%' : undefined }}
      onClick={() => open(s.id)}
    >
      <Photo label="입구" h={wide ? 90 : 70} style={{ borderRadius: 0 }} />
      <div style={{ padding: '10px 12px 12px' }}>
        <div className="row" style={{ alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontSize: 20, fontWeight: 700 }}>도보 {s.walkMin}분</span>
          <span className="cap">시간당 {won(s.shortHourly)}</span>
        </div>
        <div style={{ fontSize: 14, marginTop: 4 }}>{s.name}</div>
        <div className="row mt8" style={{ gap: 6 }}>
          <FitBadge fit={s.carFit} />
          {s.charger && <span className="badge soft">{s.charger.includes('급속') ? '급속 충전' : '완속 충전'}</span>}
          {s.access === 'auto' && <span className="badge soft">자동 방문 등록</span>}
        </div>
      </div>
    </button>
  );

  return (
    <div className="screen" style={{ background: 'var(--map)' }}>
      <StatusBar />
      <div className="pad" style={{ paddingTop: 8, position: 'relative', zIndex: 6 }}>
        <div className="row card" style={{ padding: '8px 12px', border: 0, borderRadius: 999 }}>
          <button onClick={() => router.back()} aria-label="뒤로">‹</button>
          <b className="grow">{dest?.name ?? ''}</b>
          <button className="cap" onClick={() => setListMode((m) => !m)}>{listMode ? '지도' : '목록'}</button>
        </div>
        <div className="chips nowrap mt8">
          {FILTERS.map((f) => (
            <button key={f} className={`chip${filters.includes(f) ? ' on' : ''}`} onClick={() => setFilters((x) => (x.includes(f) ? x.filter((y) => y !== f) : [...x, f]))}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {!spots ? (
        <Loading />
      ) : listMode ? (
        <div className="scroll pad" style={{ background: '#fff', marginTop: 10, paddingTop: 12 }}>
          <div className="row">
            <Dropdown value={sort} options={[...SORTS]} onChange={(v) => { setSort(v); track('sort', { sort: v }); }} />
            <span className="cap">· {shown.length}곳</span>
          </div>
          <div className="col gap12 mt12" style={{ paddingBottom: 20 }}>{shown.map((s) => card(s, true))}</div>
        </div>
      ) : (
        <>
          <MapView pins={pins} onPinClick={focusPin} style={{ position: 'absolute', inset: 0 }} />
          <div style={{ flex: 1, minHeight: 200 }} />
          <div className="sheet" style={{ paddingTop: 12 }}>
            <div className="between pad">
              <div className="row">
                <Dropdown value={sort} options={[...SORTS]} onChange={(v) => { setSort(v); track('sort', { sort: v }); }} />
                <span className="cap">· {shown.length}곳</span>
              </div>
              <button className="cap" onClick={() => setListMode(true)}>목록 보기</button>
            </div>
            <div className="carousel mt8">{shown.map((s) => card(s))}</div>
          </div>
        </>
      )}
    </div>
  );
}
