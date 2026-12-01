'use client';

// T1-1b-A 4회 모두 가능 / T1-1b-B 대체 필요 / T1-1b-B′ 대체 자리 자동 제안
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FitBanner, Photos, RehearsalLink, Specs } from '@/components/SpotInfo';
import { Loading, Nav, Photo, StatusBar } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { entryTime, md, won } from '@/lib/format';
import { useRecurringSearch } from '@/lib/useRecurring';
import type { RecurringSpot } from '@/lib/types';

export default function RecurringSpotPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { state, setRecurring, track } = useFlow();
  const { spots, dates } = useRecurringSearch();
  const { title, sessions, allowSubstitute, substitutes, destId } = state.recurring;
  const spot = spots?.find((s) => s.id === id) ?? null;
  const n = dates.length;
  const missing = spot ? spot.availability.filter((a) => !a.ok).map((a) => a.date) : [];
  const [suggest, setSuggest] = useState<Record<string, RecurringSpot>>({});

  // B′: 빈 회차마다 가장 가까운 대체 자리를 자동으로 채운다
  useEffect(() => {
    if (!spot || !allowSubstitute || missing.length === 0) return;
    Promise.all(
      missing.map((date) =>
        api<{ oneDay: RecurringSpot[] }>('/api/recurring/substitutes', { body: { destId, dates, date, excludeSpotId: spot.id } }).then((r) => [date, r.oneDay] as const),
      ),
    ).then((pairs) => {
      const all = Object.fromEntries(pairs.map(([d, l]) => [d, l]));
      const chosen: Record<string, string> = {};
      const sug: Record<string, RecurringSpot> = {};
      for (const [d, list] of Object.entries(all)) {
        const keep = substitutes[d] && list.find((x) => x.id === substitutes[d]);
        const pick = keep || list[0];
        if (pick) {
          chosen[d] = pick.id;
          sug[d] = pick;
        }
      }
      setSuggest(sug);
      setRecurring({ substitutes: chosen, spotId: spot.id });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spot?.id, allowSubstitute]);

  if (!spots) return (<div className="screen"><StatusBar /><Loading /></div>);
  if (!spot) return (<div className="screen"><StatusBar /><Nav /><div className="spinner">자리를 찾을 수 없어요</div></div>);

  const caseA = missing.length === 0;
  const entryOf = (date: string) => {
    const s = sessions.find((x) => x.date === date)!;
    return s.appointment ? entryTime(s.start, spot.walkMin) : s.start;
  };

  const goConfirm = (skip: string[] = []) => {
    setRecurring({ spotId: spot.id, skipDates: skip });
    router.push('/recurring/confirm');
  };

  return (
    <div className="screen">
      <StatusBar />
      <Nav title={spot.name} meta={`도보 ${spot.walkMin}분 · 정기 ${won(spot.regularHourly)}`} />
      <div className="scroll pad" style={{ paddingBottom: 24 }}>
        <FitBanner spot={spot} />

        <div className="between mt16">
          <b style={{ fontSize: 14 }}>{title} {n}회 기준</b>
          <span className="cap">{caseA ? `${n}회 모두 가능` : `${n - missing.length}회 가능 · ${missing.length}회 대체`}</span>
        </div>
        <div className="dates mt8" style={{ gridTemplateColumns: `repeat(${Math.min(n, 4)}, 1fr)` }}>
          {spot.availability.map((a) => (
            <div key={a.date} className={`dchip ${a.ok ? 'dark' : 'warn'}`}>
              {md(a.date)}
              <small>{a.ok ? entryOf(a.date) : '예약 불가'}</small>
            </div>
          ))}
        </div>

        {caseA && (
          <div className="box mt12">
            <b style={{ fontSize: 14 }}>{n}회 모두 이 자리로 잡을 수 있어요</b>
            <div className="cap">매번 같은 입구 · 같은 동선으로 오면 돼요</div>
          </div>
        )}

        {!caseA && !allowSubstitute && (
          <div className="box mt12" style={{ background: 'var(--orange-bg)' }}>
            <b style={{ fontSize: 14 }} className="orange">{missing.map(md).join(', ')}은 예약이 불가해요</b>
            <div className="cap">그 회차만 근처 다른 자리로 잡을 수 있어요</div>
          </div>
        )}

        {!caseA && allowSubstitute && (
          <div className="box mt12">
            <b style={{ fontSize: 14 }} className="orange">{missing.map(md).join(', ')} 예약 불가</b>
            <div className="cap" style={{ lineHeight: 1.5 }}>
              대신 가장 가까운 자리로 자동 선택되었어요.
              <br />
              ‘바꾸기’를 눌러 다른 곳을 선택할 수 있어요.
            </div>
            {missing.map((d) => {
              const sub = suggest[d];
              return (
                <div key={d} className="card row mt8" style={{ padding: 10 }}>
                  <Photo label="입구" h={44} w={44} />
                  <div className="grow">
                    <b style={{ fontSize: 14 }}>{sub ? sub.name : '찾는 중…'}</b>
                    <div className="cap">{md(d)} · {sub ? `도보 ${sub.walkMin}분 · 시간당 ${won(sub.regularHourly)}` : ''}</div>
                  </div>
                  <button className="cap" style={{ fontWeight: 700, color: 'var(--ink)' }} onClick={() => { track('substitute_change_open', { date: d }); router.push(`/recurring/substitute/${d}`); }}>
                    바꾸기 ›
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <Photos spot={spot} />
        <RehearsalLink spotId={spot.id} />
        <Specs spot={spot} />
      </div>

      <div className="bottom col gap8">
        {caseA && (
          <button className="btn btn-primary" onClick={() => { track('choose_spot_recurring', { case: 'A', spotId: spot.id }); goConfirm(); }}>
            이 자리로 {n}회 예약하기
          </button>
        )}
        {!caseA && !allowSubstitute && (
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { track('choose_spot_recurring', { case: 'B-skip', spotId: spot.id }); setRecurring({ substitutes: {} }); goConfirm(missing); }}>
              {n - missing.length}회만 예약하기
            </button>
            <button
              className="btn btn-primary"
              style={{ flex: 1.4 }}
              onClick={() => {
                track('choose_spot_recurring', { case: 'B', spotId: spot.id });
                setRecurring({ spotId: spot.id, substitutes: {}, skipDates: [] });
                router.push(`/recurring/substitute/${missing[0]}`);
              }}
            >
              {md(missing[0])} 대체 자리 고르기
            </button>
          </div>
        )}
        {!caseA && allowSubstitute && (
          <>
            <button
              className="btn btn-primary"
              disabled={Object.keys(suggest).length < missing.length}
              onClick={() => { track('choose_spot_recurring', { case: "B'", spotId: spot.id }); goConfirm(); }}
            >
              대체 자리 포함해서 {n}회 예약하기
            </button>
            <button className="link" style={{ alignSelf: 'center' }} onClick={() => { setRecurring({ substitutes: {} }); goConfirm(missing); }}>
              {n - missing.length}회만 예약하기
            </button>
          </>
        )}
      </div>
    </div>
  );
}
