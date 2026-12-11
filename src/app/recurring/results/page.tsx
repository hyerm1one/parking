'use client';

// B2 정기 자리 검색 결과 (N회 기준)
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import DateChips from '@/components/DateChips';
import type { MapPin } from '@/components/MapView';
import { ArrivalHead, Carousel, ResultsShell, SearchPill, cardPhoto } from '@/components/ResultsShell';
import { Dropdown, FitTag, Loading, Meta, Photo, SORTS, StatusBar, sortSpots, type SortKey } from '@/components/ui';
import { useFlow } from '@/lib/flow';
import { md, won } from '@/lib/format';
import { useRecurringSearch } from '@/lib/useRecurring';
import type { RecurringSpot } from '@/lib/types';

export default function RecurringResults() {
  const router = useRouter();
  const { state, setRecurring, track } = useFlow();
  const { spots, dest, dates, empty } = useRecurringSearch();
  const { allowSubstitute } = state.recurring;
  const [allOnly, setAllOnly] = useState(false);
  const [charger, setCharger] = useState(false);
  const [sort, setSort] = useState<SortKey>('목적지와 가까운 순');
  const [selected, setSelected] = useState<string | null>(null);
  const n = dates.length;

  useEffect(() => {
    if (empty) router.replace('/recurring');
  }, [empty, router]);

  const shown = useMemo(() => {
    if (!spots) return [];
    let l = spots.filter((s) => s.okCount >= n - 1); // 2회 이상 비는 자리는 제외
    if (allOnly) l = l.filter((s) => s.okCount === n);
    if (charger) l = l.filter((s) => s.charger);
    return sortSpots(l, sort, (s) => s.regularHourly);
  }, [spots, n, allOnly, charger, sort]);

  if (!spots || !dest)
    return (
      <div className="screen">
        <StatusBar />
        <Loading />
      </div>
    );

  const nearest = shown.length ? shown.reduce((a, b) => (b.walkMin < a.walkMin ? b : a)).id : null;
  const sel = selected ?? shown[0]?.id ?? null;

  const pins: MapPin[] = [
    { id: 'dest', label: dest.entranceLabel, x: dest.mockX, y: dest.mockY, lat: dest.lat, lng: dest.lng, variant: 'dest' },
    ...shown.map((s) => ({
      id: s.id,
      price: won(s.regularHourly),
      walk: `도보 ${s.walkMin}분`,
      x: s.mockX,
      y: s.mockY,
      lat: s.lat,
      lng: s.lng,
      variant: s.id === sel ? ('selected' as const) : ('default' as const),
    })),
  ];

  const open = (s: RecurringSpot) => {
    track('open_spot_recurring', { spotId: s.id, okCount: s.okCount, n, allowSubstitute });
    setRecurring({ spotId: s.id, substitutes: {}, skipDates: [] });
    router.push(`/recurring/spot/${s.id}`);
  };

  return (
    <ResultsShell
      pins={pins}
      onPinClick={(id) => {
        if (id === 'dest') return;
        setSelected(id);
        track('tap_pin', { spotId: id });
      }}
      top={
        <>
          <SearchPill right={<span className="cap" style={{ flex: 'none' }}>{md(dates[0])} ~ {md(dates[n - 1])}</span>}>
            <Meta items={[dest.name, `정기 ${n}회`]} />
          </SearchPill>
          <div className="chips nowrap" style={{ padding: '2px 0' }}>
            <button
              className={`chip${allOnly ? ' on' : ''}`}
              onClick={() => {
                setAllOnly(!allOnly);
                if (!allOnly) setRecurring({ allowSubstitute: false });
                track('filter', { allOnly: !allOnly });
              }}
            >
              {n}회 모두 가능
            </button>
            <button
              className={`chip${allowSubstitute ? ' on' : ''}`}
              onClick={() => {
                setRecurring({ allowSubstitute: !allowSubstitute });
                if (!allowSubstitute) setAllOnly(false);
                track('filter', { allowSubstitute: !allowSubstitute });
              }}
            >
              대체 1회 허용
            </button>
            <button className={`chip${charger ? ' on' : ''}`} onClick={() => setCharger(!charger)}>
              전기차 충전
            </button>
          </div>
        </>
      }
      header={
          <div className="row" style={{ gap: 6 }}>
            <Dropdown value={sort} options={SORTS} onChange={(v) => { setSort(v); track('sort', { sort: v }); }} />
            <span className="dot" />
            <span className="b14" style={{ color: 'var(--g6)' }}>{shown.length}곳</span>
          </div>
      }
      sheet={
        <div className="col gap16">
          {shown.length === 0 ? (
            <div className="spinner">조건에 맞는 자리가 없어요</div>
          ) : (
            <Carousel ids={shown.map((s) => s.id)} selected={sel} onSelect={setSelected}>
              {shown.map((s) => (
                <button key={s.id} className={`card${s.id === sel ? ' selected' : ''}`} style={{ textAlign: 'left', overflow: 'hidden', width: 270 }} onClick={() => open(s)}>
                  <Photo src={cardPhoto(s.id)} h={96} style={{ borderRadius: '8px 8px 0 0' }}>
                    {s.id === nearest && (
                      <span className="tag orange" style={{ position: 'absolute', left: 8, top: 8, zIndex: 1 }}>
                        가장 가까운 주차 공간
                      </span>
                    )}
                  </Photo>
                  <div className="col gap8" style={{ padding: 10 }}>
                    <ArrivalHead walkMin={s.walkMin} hourly={s.regularHourly} name={s.name} />
                    <DateChips availability={s.availability} compact />
                    <div className="row" style={{ gap: 6 }}>
                      <span className={`tag ${s.okCount === n ? 'blue' : 'gray'}`}>{s.okCount === n ? `${n}회 모두 가능` : `${s.okCount}회 가능`}</span>
                      <FitTag fit={s.carFit} />
                    </div>
                  </div>
                </button>
              ))}
            </Carousel>
          )}
        </div>
      }
    />
  );
}
