'use client';

// T1-2 대체 자리 고르기 (지도에서 선택)
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import MapView, { type MapPin } from '@/components/MapView';
import { Dropdown, FitBadge, Loading, Nav, Photo, SORTS, StatusBar, sortSpots, type SortKey } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { entryTime, md, won } from '@/lib/format';
import { useRecurringSearch } from '@/lib/useRecurring';
import type { RecurringSpot } from '@/lib/types';

const short = (name: string) => name.split(' ')[0];

export default function SubstitutePage() {
  const { date } = useParams<{ date: string }>();
  const router = useRouter();
  const { state, setRecurring, track } = useFlow();
  const { spots, dest, dates } = useRecurringSearch();
  const { spotId, sessions, substitutes, destId } = state.recurring;
  const [tab, setTab] = useState<'one' | 'all'>('one');
  const [sort, setSort] = useState<SortKey>('입구까지 가까운 순');
  const [cands, setCands] = useState<{ oneDay: RecurringSpot[]; allDates: RecurringSpot[] } | null>(null);
  const [sel, setSel] = useState<string | null>(substitutes[date] ?? null);
  const n = dates.length;
  const orig = spots?.find((s) => s.id === spotId) ?? null;

  useEffect(() => {
    if (!spotId || dates.length === 0) return;
    api<{ oneDay: RecurringSpot[]; allDates: RecurringSpot[] }>('/api/recurring/substitutes', {
      body: { destId, dates, date, excludeSpotId: spotId },
    }).then((r) => {
      setCands(r);
      setSel((cur) => cur ?? r.oneDay[0]?.id ?? null);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spotId, date, dates.join(',')]);

  const list = useMemo(() => {
    if (!cands) return [];
    return sortSpots(tab === 'one' ? cands.oneDay : cands.allDates, sort, (s) => s.regularHourly);
  }, [cands, tab, sort]);

  if (!spots || !dest || !orig || !cands) return (<div className="screen"><StatusBar /><Loading /></div>);

  const missing = orig.availability.filter((a) => !a.ok).map((a) => a.date);
  const selected = list.find((s) => s.id === sel) ?? list[0] ?? null;
  const session = sessions.find((s) => s.date === date);
  const entry = session ? (session.appointment && selected ? entryTime(session.start, selected.walkMin) : session.start) : '';

  const pins: MapPin[] = [
    { id: 'dest', label: dest.entranceLabel, x: dest.mockX, y: dest.mockY, lat: dest.lat, lng: dest.lng, variant: 'dest' },
    { id: 'orig', label: `${short(orig.name)} · ${md(date)} 만석`, x: orig.mockX, y: orig.mockY, lat: orig.lat, lng: orig.lng, variant: 'ghost' },
    ...list.map((s) => {
      const isSel = selected?.id === s.id;
      const all = s.okCount === n;
      return {
        id: s.id,
        label: isSel ? `${s.walkMin}분 · ${short(s.name)}` : all ? `${s.walkMin}분 · ${n}회 가능` : `${s.walkMin}분 · ${md(date)}`,
        x: s.mockX,
        y: s.mockY,
        lat: s.lat,
        lng: s.lng,
        variant: isSel ? ('selected' as const) : all ? ('strong' as const) : ('default' as const),
      };
    }),
  ];

  const confirm = () => {
    if (!selected) return;
    if (tab === 'all') {
      track('substitute_move_all', { from: orig.id, to: selected.id });
      setRecurring({ spotId: selected.id, substitutes: {}, skipDates: [] });
      router.push('/recurring/confirm');
      return;
    }
    const nextSubs = { ...substitutes, [date]: selected.id };
    track('substitute_chosen', { date, spotId: selected.id });
    setRecurring({ substitutes: nextSubs, skipDates: [] });
    const next = missing.find((d) => !nextSubs[d]);
    router.push(next ? `/recurring/substitute/${next}` : '/recurring/confirm');
  };

  return (
    <div className="screen">
      <StatusBar />
      <Nav title={`${md(date)} 대체 자리 고르기`} />
      <div className="pad" style={{ paddingBottom: 10 }}>
        <div className="box" style={{ padding: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 700 }}>기존 자리 {orig.name} · {md(date)}만 비어 있지 않아요</div>
          <div className="dates mt8" style={{ gridTemplateColumns: `repeat(${Math.min(n, 4)}, 1fr)` }}>
            {orig.availability.slice(0, 4).map((a) => (
              <div key={a.date} className={`dchip ${a.ok ? 'dark' : 'warn'}`}>
                {md(a.date)}
                <small>{a.ok ? short(orig.name) : a.date === date ? '대체 필요' : substitutes[a.date] ? '대체 완료' : '대체 필요'}</small>
              </div>
            ))}
          </div>
        </div>
      </div>

      <MapView
        pins={pins}
        onPinClick={(id) => {
          if (id === 'dest' || id === 'orig') return;
          setSel(id);
          track('tap_pin', { spotId: id, screen: 'substitute' });
        }}
        style={{ flex: 1, minHeight: 200 }}
      >
        <div className="row" style={{ position: 'absolute', left: 12, top: 12, zIndex: 4, background: '#fff', borderRadius: 999, padding: '4px 10px', gap: 8, fontSize: 10, boxShadow: '0 1px 4px rgba(0,0,0,.12)' }}>
          <span>○ {md(date)}만</span>
          <span style={{ fontWeight: 700 }}>◎ {n}회 모두</span>
          <span className="faint">◌ 기존(만석)</span>
        </div>
      </MapView>

      <div className="sheet" style={{ marginTop: -16, padding: '4px 20px 10px' }}>
        <div className="grabber" />
        <div className="seg mt8">
          <button className={tab === 'one' ? 'on' : ''} onClick={() => { setTab('one'); setSel(cands.oneDay[0]?.id ?? null); }}>{md(date)}만 대체</button>
          <button className={tab === 'all' ? 'on' : ''} onClick={() => { setTab('all'); setSel(cands.allDates[0]?.id ?? null); track('substitute_tab_all'); }}>{n}회 모두 옮기기</button>
        </div>
        <div className="between mt12">
          <b style={{ fontSize: 14 }}>{tab === 'one' ? `${md(date)} ${entry} · 근처 ${list.length}곳` : `${n}회 모두 가능 · ${list.length}곳`}</b>
          <Dropdown value={sort} options={[...SORTS]} onChange={setSort} />
        </div>
        {selected ? (
          <div className="card selected row mt8" style={{ padding: 10 }}>
            <Photo label="입구" h={60} w={60} />
            <div className="grow">
              <div className="row" style={{ alignItems: 'baseline', gap: 6 }}>
                <b style={{ fontSize: 17 }}>도보 {selected.walkMin}분</b>
                <span style={{ fontSize: 13 }}>{selected.name}</span>
              </div>
              <div className="cap">정기 시간당 {won(selected.regularHourly)} · {tab === 'one' ? `${md(date)} ${entry} 가능` : `${n}회 모두 가능`}</div>
              <div className="row mt8" style={{ gap: 4 }}>
                {(tab === 'one' ? cands.oneDay[0] : cands.allDates[0])?.id === selected.id && <span className="badge orange">추천</span>}
                <FitBadge fit={selected.carFit} />
              </div>
            </div>
            <button className="faint" onClick={() => router.push(`/rehearsal/${selected.id}`)} aria-label="리허설 보기">›</button>
          </div>
        ) : (
          <div className="spinner" style={{ padding: 20 }}>가능한 자리가 없어요</div>
        )}
        <div className="between mt8">
          <span className="cap faint" style={{ fontSize: 11 }}>지도에서 핀을 누르면 다른 자리를 볼 수 있어요</span>
          <button
            className="cap"
            style={{ fontWeight: 700, color: 'var(--ink)' }}
            onClick={() => {
              track('substitute_skip', { date });
              const subs = { ...substitutes };
              delete subs[date];
              setRecurring({ substitutes: subs, skipDates: [date] });
              router.push('/recurring/confirm');
            }}
          >
            {md(date)}은 빼고 {n - 1}회만 ›
          </button>
        </div>
      </div>

      <div className="bottom split">
        <div className="grow">
          <b>{tab === 'one' ? `${n - 1}회 + 대체 1회` : `${n}회 모두 이 자리`}</b>
          <div className="cap">{selected ? (tab === 'one' ? `${md(date)}만 ${selected.name}` : selected.name) : ''}</div>
        </div>
        <button className="btn btn-primary" disabled={!selected} onClick={confirm}>
          이대로 예약하기
        </button>
      </div>
    </div>
  );
}
