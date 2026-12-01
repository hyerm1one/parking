'use client';

// T1-1a 자리 검색 결과 · N회 기준  /  T1-1a′ 대체 1회 허용
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import DateChips from '@/components/DateChips';
import MapView, { type MapPin } from '@/components/MapView';
import { Dropdown, FitBadge, Loading, Photo, SORTS, StatusBar, sortSpots, type SortKey } from '@/components/ui';
import { useFlow } from '@/lib/flow';
import { md, won } from '@/lib/format';
import { useRecurringSearch } from '@/lib/useRecurring';
import type { RecurringSpot } from '@/lib/types';

export default function RecurringResults() {
  const router = useRouter();
  const { state, setRecurring, track } = useFlow();
  const { spots, dest, dates, empty } = useRecurringSearch();
  const { title, allowSubstitute } = state.recurring;
  const [allOnly, setAllOnly] = useState(false);
  const [charger, setCharger] = useState(false);
  const [sort, setSort] = useState<SortKey>('입구까지 가까운 순');
  const [selected, setSelected] = useState<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const n = dates.length;

  useEffect(() => {
    if (empty) router.replace('/recurring');
  }, [empty, router]);

  const shown = useMemo(() => {
    if (!spots) return [];
    let l = spots.filter((s) => s.okCount >= n - 1); // 2회 이상 비는 자리는 제외
    if (allOnly) l = l.filter((s) => s.okCount === n);
    if (charger) l = l.filter((s) => s.charger);
    const sorted = sortSpots(l, sort, (s) => s.regularHourly);
    // 방금 본 자리는 맨 앞
    const last = state.lastViewedSpot;
    return last ? [...sorted.filter((s) => s.id === last), ...sorted.filter((s) => s.id !== last)] : sorted;
  }, [spots, n, allOnly, charger, sort, state.lastViewedSpot]);

  if (!spots || !dest) return (<div className="screen"><StatusBar /><Loading /></div>);

  const pins: MapPin[] = [
    { id: 'dest', label: dest.entranceLabel, x: dest.mockX, y: dest.mockY, lat: dest.lat, lng: dest.lng, variant: 'dest' },
    ...shown.map((s) => ({
      id: s.id,
      label: `${s.walkMin}분 · ${s.okCount}/${n}`,
      x: s.mockX,
      y: s.mockY,
      lat: s.lat,
      lng: s.lng,
      variant: s.id === selected ? ('selected' as const) : ('default' as const),
    })),
  ];

  const open = (s: RecurringSpot) => {
    track('open_spot_recurring', { spotId: s.id, okCount: s.okCount, n, allowSubstitute });
    setRecurring({ spotId: s.id, substitutes: {}, skipDates: [] });
    router.push(`/recurring/spot/${s.id}`);
  };

  const label = (s: RecurringSpot) => {
    if (s.okCount === n) return <span className="badge dark">{n}회 모두 가능</span>;
    const miss = s.availability.filter((a) => !a.ok).map((a) => md(a.date));
    return <span className="badge orange">{s.okCount}회 + {miss.join('·')} 대체</span>;
  };

  return (
    <div className="screen" style={{ background: 'var(--map)' }}>
      <MapView
        pins={pins}
        onPinClick={(id) => {
          if (id === 'dest') return;
          setSelected(id);
          track('tap_pin', { spotId: id });
          cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
        }}
        style={{ position: 'absolute', inset: 0 }}
      />
      <StatusBar />
      <div className="pad" style={{ paddingTop: 8, position: 'relative', zIndex: 6 }}>
        <div className="row card" style={{ padding: '10px 14px', border: 0, borderRadius: 999 }}>
          <button onClick={() => router.back()} aria-label="뒤로">‹</button>
          <b className="grow" style={{ fontSize: 15 }}>{title} · 정기 {n}회</b>
          <span className="cap">{md(dates[0])} ~ {md(dates[n - 1])}</span>
        </div>
        <div className="chips nowrap mt8">
          <button className={`chip${allOnly ? ' on' : ''}`} onClick={() => { setAllOnly(!allOnly); if (!allOnly) setRecurring({ allowSubstitute: false }); track('filter', { allOnly: !allOnly }); }}>
            {n}회 모두 가능
          </button>
          <button
            className={`chip${allowSubstitute ? ' on' : ''}`}
            onClick={() => { setRecurring({ allowSubstitute: !allowSubstitute }); if (!allowSubstitute) setAllOnly(false); track('filter', { allowSubstitute: !allowSubstitute }); }}
          >
            대체 1회 허용
          </button>
          <button className={`chip${charger ? ' on' : ''}`} onClick={() => setCharger(!charger)}>충전기</button>
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 220 }} />
      <div className="sheet" style={{ paddingTop: 12 }}>
        <div className="row pad">
          <Dropdown value={sort} options={[...SORTS]} onChange={(v) => { setSort(v); track('sort', { sort: v }); }} />
          <span className="cap">· {shown.length}곳</span>
        </div>
        {allowSubstitute && <div className="cap pad mt8">한 회차가 안 되면 가까운 자리로 자동으로 채워 드려요</div>}
        <div className="carousel mt8">
          {shown.map((s) => (
            <button
              key={s.id}
              ref={(el) => {
                cardRefs.current[s.id] = el;
              }}
              className={`card${selected === s.id ? ' selected' : ''}`}
              style={{ textAlign: 'left', overflow: 'hidden' }}
              onClick={() => open(s)}
            >
              <div style={{ position: 'relative' }}>
                {state.lastViewedSpot === s.id && <span className="badge dark" style={{ position: 'absolute', left: 10, top: 8, zIndex: 1 }}>방금 본 자리</span>}
                <Photo label="입구" h={64} style={{ borderRadius: 0 }} />
              </div>
              <div style={{ padding: '10px 12px 12px' }}>
                <div className="row" style={{ alignItems: 'baseline', gap: 6 }}>
                  <span style={{ fontSize: 19, fontWeight: 700 }}>도보 {s.walkMin}분</span>
                  <span className="cap">정기 시간당 {won(s.regularHourly)}</span>
                </div>
                <div style={{ fontSize: 14, margin: '2px 0 8px' }}>{s.name}</div>
                <DateChips availability={s.availability} compact />
                <div className="row mt8" style={{ gap: 6 }}>
                  {label(s)}
                  <FitBadge fit={s.carFit} />
                </div>
              </div>
            </button>
          ))}
          {shown.length === 0 && <div className="spinner">조건에 맞는 자리가 없어요</div>}
        </div>
      </div>
    </div>
  );
}
