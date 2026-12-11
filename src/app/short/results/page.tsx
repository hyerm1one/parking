'use client';

// A2 검색 결과 (원래 T2-2): 지도 + 정렬 + 자리 카드 캐러셀
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import type { MapPin } from '@/components/MapView';
import { ArrivalHead, Carousel, ResultsShell, SearchPill, cardPhoto, chargerTag } from '@/components/ResultsShell';
import { Dropdown, FitTag, Icon, Loading, Photo, SORTS, sortSpots, type SortKey } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { VEHICLE } from '@/lib/demo';
import { won } from '@/lib/format';
import type { DestinationDTO, NearSpot } from '@/lib/types';

const FILTERS = ['전기차 충전', '지상 주차', '심야 출차'];

export default function ResultsPage() {
  const router = useRouter();
  const { ready, state, setShort, set, track } = useFlow();
  const destId = state.short.destId;
  const [dest, setDest] = useState<DestinationDTO | null>(null);
  const [spots, setSpots] = useState<NearSpot[] | null>(null);
  const [sort, setSort] = useState<SortKey>('목적지와 가까운 순');
  const [selected, setSelected] = useState<string | null>(null);
  const [listMode, setListMode] = useState(false);
  const [filters, setFilters] = useState<string[]>([]);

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
    if (filters.includes('전기차 충전')) l = l.filter((s) => s.charger);
    if (filters.includes('지상 주차')) l = l.filter((s) => s.ground === '지상');
    if (filters.includes('심야 출차')) l = l.filter((s) => s.nightOut.includes('24'));
    return sortSpots(l, sort, (s) => s.shortHourly);
  }, [spots, sort, filters]);

  const sel = selected ?? shown[0]?.id ?? null;

  const pins: MapPin[] = dest
    ? [
        { id: 'dest', label: dest.entranceLabel, x: dest.mockX, y: dest.mockY, lat: dest.lat, lng: dest.lng, variant: 'dest' },
        ...shown.map((s) => ({
          id: s.id,
          price: won(s.shortHourly),
          walk: `도보 ${s.walkMin}분`,
          x: s.mockX,
          y: s.mockY,
          lat: s.lat,
          lng: s.lng,
          variant: s.id === sel ? ('selected' as const) : ('default' as const),
        })),
      ]
    : [];

  const open = (id: string) => {
    track('open_spot', { spotId: id, sort });
    setShort({ spotId: id });
    set({ lastViewedSpot: id });
    router.push(`/spots/${id}`);
  };

  const toggle = (f: string) => setFilters((fs) => (fs.includes(f) ? fs.filter((x) => x !== f) : [...fs, f]));

  const card = (s: NearSpot, wide?: boolean) => (
    <button
      key={s.id}
      onClick={() => open(s.id)}
      className={`card${s.id === sel ? ' selected' : ''}`}
      style={{ overflow: 'hidden', textAlign: 'left', width: wide ? '100%' : 250, display: 'flex', flexDirection: 'column' }}
    >
      <Photo src={cardPhoto(s.id)} h={115} style={{ borderRadius: '8px 8px 0 0' }} label={cardPhoto(s.id) ? undefined : '입구 사진'} />
      <div className="col gap4" style={{ padding: 10 }}>
        <ArrivalHead walkMin={s.walkMin} hourly={s.shortHourly} name={s.name} />
        <div className="row" style={{ gap: 6 }}>
          <FitTag fit={s.carFit} />
          {chargerTag(s.charger) && <span className="tag blue">{chargerTag(s.charger)}</span>}
        </div>
      </div>
    </button>
  );

  return (
    <ResultsShell
      pins={pins}
      onPinClick={(id) => id !== 'dest' && setSelected(id)}
      top={
        <>
          <SearchPill right={<button className="link sm" onClick={() => router.push('/search')}>목록</button>}>{dest?.name ?? '…'}</SearchPill>
          <div className="row" style={{ gap: 8, padding: '2px 0' }}>
            <div className="chips nowrap grow">
              <span className="chip on">{VEHICLE.model}</span>
              {FILTERS.map((f) => (
                <button key={f} className={`chip${filters.includes(f) ? ' on' : ''}`} onClick={() => toggle(f)}>
                  {f}
                </button>
              ))}
            </div>
            <span className="icon-chip" aria-label="필터 추가">
              <Icon name="plus" size={18} />
            </span>
          </div>
        </>
      }
      header={
          <div className="between">
            <div className="row" style={{ gap: 6 }}>
              <Dropdown value={sort} options={SORTS} onChange={(v) => { setSort(v); track('sort', { sort: v }); }} />
              <span className="dot" />
              <span className="b14" style={{ color: 'var(--g6)' }}>{shown.length}곳</span>
            </div>
            <button className="link sm" onClick={() => setListMode((m) => !m)}>
              {listMode ? '지도 보기' : '목록 보기'}
            </button>
          </div>
      }
      sheet={
        <div className="col gap16">
          {!spots ? (
            <Loading />
          ) : shown.length === 0 ? (
            <div className="spinner">조건에 맞는 자리가 없어요</div>
          ) : listMode ? (
            <div className="col gap12" style={{ maxHeight: 360, overflowY: 'auto', paddingRight: 20 }}>
              {shown.map((s) => card(s, true))}
            </div>
          ) : (
            <Carousel ids={shown.map((s) => s.id)} selected={sel} onSelect={setSelected}>
              {shown.map((s) => card(s))}
            </Carousel>
          )}
        </div>
      }
    />
  );
}
