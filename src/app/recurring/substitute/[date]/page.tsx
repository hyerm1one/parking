'use client';

// B3′-1 대체 주차 공간 선택 (지도 + 후보 카드) → 카드를 누르면 그 공간 미리보기
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import MapView, { type MapPin } from '@/components/MapView';
import { ArrivalHead } from '@/components/ResultsShell';
import { Dropdown, FitTag, Icon, Loading, Nav, Photo, SORTS, StatusBar, sortSpots, type SortKey } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { md, won } from '@/lib/format';
import { photosOf } from '@/lib/photos';
import { useRecurringSearch } from '@/lib/useRecurring';
import type { RecurringSpot } from '@/lib/types';

const short = (name: string) => name.split(' ')[0];

export default function SubstitutePage() {
  const { date } = useParams<{ date: string }>();
  const router = useRouter();
  const { state, track } = useFlow();
  const { spots, dest, dates } = useRecurringSearch();
  const { spotId, substitutes, destId } = state.recurring;
  const [tab, setTab] = useState<'one' | 'all'>('one');
  const [sort, setSort] = useState<SortKey>('목적지와 가까운 순');
  const [cands, setCands] = useState<{ oneDay: RecurringSpot[]; allDates: RecurringSpot[] } | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const n = dates.length;
  const orig = spots?.find((s) => s.id === spotId) ?? null;

  useEffect(() => {
    if (!spotId || dates.length === 0) return;
    api<{ oneDay: RecurringSpot[]; allDates: RecurringSpot[] }>('/api/recurring/substitutes', {
      body: { destId, dates, date, excludeSpotId: spotId },
    }).then(setCands);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spotId, date, dates.join(',')]);

  const list = useMemo(() => {
    if (!cands) return [];
    return sortSpots(tab === 'one' ? cands.oneDay : cands.allDates, sort, (s) => s.regularHourly);
  }, [cands, tab, sort]);

  if (!spots || !dest || !orig || !cands)
    return (
      <div className="screen">
        <StatusBar />
        <Loading />
      </div>
    );

  const selected = list.find((s) => s.id === (sel ?? (tab === 'one' ? substitutes[date] : null))) ?? list[0] ?? null;
  const recommended = (tab === 'one' ? cands.oneDay[0] : cands.allDates[0])?.id;

  const pins: MapPin[] = [
    { id: 'dest', label: dest.entranceLabel, x: dest.mockX, y: dest.mockY, lat: dest.lat, lng: dest.lng, variant: 'dest' },
    ...list.map((s) => ({
      id: s.id,
      price: won(s.regularHourly),
      walk: `도보 ${s.walkMin}분`,
      x: s.mockX,
      y: s.mockY,
      lat: s.lat,
      lng: s.lng,
      variant: selected?.id === s.id ? ('selected' as const) : ('default' as const),
    })),
  ];

  const open = (s: RecurringSpot) => {
    if (tab === 'all') {
      track('substitute_move_all', { from: orig.id, to: s.id });
      router.push(`/recurring/spot/${s.id}`);
      return;
    }
    track('substitute_preview', { date, spotId: s.id });
    router.push(`/recurring/spot/${s.id}?subFor=${date}`);
  };

  return (
    <div className="screen" style={{ background: 'var(--map)' }}>
      <div style={{ background: '#fff', position: 'relative', zIndex: 6, boxShadow: '0 0 6px rgba(0,0,0,.13)', borderRadius: '0 0 16px 16px', paddingBottom: 12 }}>
        <StatusBar />
        <Nav title={`${md(date)} 대체 주차 공간 선택`} />
        <div className="pad col gap12">
          <div className="dates">
            {orig.availability.slice(0, 4).map((a) => (
              <div key={a.date} className={`dchip sm${a.ok ? '' : ' warn'}`}>
                <b>{md(a.date)}</b>
                <small>{a.ok ? short(orig.name) : '대체 필요'}</small>
              </div>
            ))}
          </div>
          <div className="chips nowrap">
            <button className={`chip${tab === 'one' ? ' on' : ''}`} onClick={() => { setTab('one'); setSel(null); }}>
              {md(date)}
            </button>
            <button className={`chip${tab === 'all' ? ' on' : ''}`} onClick={() => { setTab('all'); setSel(null); track('substitute_tab_all'); }}>
              {n}회 모두 옮기기
            </button>
          </div>
        </div>
      </div>

      <MapView
        pins={pins}
        onPinClick={(id) => {
          if (id === 'dest') return;
          setSel(id);
          track('tap_pin', { spotId: id, screen: 'substitute' });
        }}
        style={{ flex: 1, minHeight: 180, marginTop: -16 }}
      />

      <div className="sheet col gap16" style={{ padding: '10px 20px calc(28px + env(safe-area-inset-bottom))' }}>
        <span className="grabber" />
        <div className="row" style={{ gap: 6 }}>
          <Dropdown value={sort} options={SORTS} onChange={setSort} />
          <span className="dot" />
          <span className="b14" style={{ color: 'var(--g6)' }}>{list.length}곳</span>
        </div>
        {selected ? (
          <button className="card selected row" style={{ padding: 12, gap: 12, textAlign: 'left' }} onClick={() => open(selected)}>
            <Photo src={photosOf(selected.id).thumb} h={64} w={64} />
            <div className="col gap6 grow">
              <ArrivalHead walkMin={selected.walkMin} hourly={selected.regularHourly} name={selected.name} />
              <div className="row" style={{ gap: 6 }}>
                {recommended === selected.id && <span className="tag orange">추천</span>}
                <FitTag fit={selected.carFit} />
              </div>
            </div>
            <Icon name="chevron-right-gray" size={20} />
          </button>
        ) : (
          <div className="spinner" style={{ padding: 20 }}>가능한 자리가 없어요</div>
        )}
        <p className="cap faint" style={{ textAlign: 'center' }}>지도에서 핀을 누르면 다른 공간을 볼 수 있어요</p>
      </div>
    </div>
  );
}
