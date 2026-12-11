'use client';

// B3 이 자리로 N회 / B3′ 빈 회차는 가장 가까운 대체 공간 자동 선택
// ?subFor=날짜 : B3′-1에서 고른 대체 공간 미리보기 (그 날짜만 이 공간)
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { CarFit, Icon, Loading, Meta, Nav, Photo, PriceNotice, SpotPhotos, SpotSpecs, StatusBar, WalkBadge } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { entryTime, md, won } from '@/lib/format';
import { photosOf } from '@/lib/photos';
import { useRecurringSearch } from '@/lib/useRecurring';
import type { RecurringSpot } from '@/lib/types';

function RecurringSpotInner() {
  const { id } = useParams<{ id: string }>();
  const subFor = useSearchParams().get('subFor');
  const router = useRouter();
  const { state, setRecurring, track } = useFlow();
  const { spots, dates } = useRecurringSearch();
  const { title, sessions, substitutes, destId } = state.recurring;
  const spot = spots?.find((s) => s.id === id) ?? null;
  const mainSpot = subFor ? spots?.find((s) => s.id === state.recurring.spotId) ?? null : spot;
  const n = dates.length;
  const missing = !subFor && spot ? spot.availability.filter((a) => !a.ok).map((a) => a.date) : [];
  const [suggest, setSuggest] = useState<Record<string, RecurringSpot>>({});

  // B3′: 빈 회차마다 가장 가까운 대체 공간을 자동으로 채운다 (이미 고른 게 있으면 유지)
  useEffect(() => {
    if (!spot || subFor || missing.length === 0) return;
    Promise.all(
      missing.map((date) =>
        api<{ oneDay: RecurringSpot[] }>('/api/recurring/substitutes', { body: { destId, dates, date, excludeSpotId: spot.id } }).then((r) => [date, r.oneDay] as const),
      ),
    ).then((pairs) => {
      const chosen: Record<string, string> = {};
      const sug: Record<string, RecurringSpot> = {};
      for (const [d, list] of pairs) {
        const keep = substitutes[d] ? list.find((x) => x.id === substitutes[d]) ?? spots?.find((x) => x.id === substitutes[d]) : undefined;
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
  }, [spot?.id, subFor]);

  if (!spots)
    return (
      <div className="screen">
        <StatusBar />
        <Loading />
      </div>
    );
  if (!spot)
    return (
      <div className="screen">
        <StatusBar />
        <Nav />
        <div className="spinner">자리를 찾을 수 없어요</div>
      </div>
    );

  const entryOf = (date: string, walk: number) => {
    const s = sessions.find((x) => x.date === date)!;
    return s.appointment ? entryTime(s.start, walk) : s.start;
  };

  const goConfirm = (skip: string[] = []) => {
    setRecurring({ skipDates: skip, ...(subFor ? {} : { spotId: spot.id }) });
    router.push('/recurring/confirm');
  };

  const caseA = !subFor && missing.length === 0;

  return (
    <div className="screen">
      <StatusBar />
      <Nav title={spot.name} right={<WalkBadge min={spot.walkMin} />} />
      <div className="scroll pad col gap24" style={{ paddingTop: 16, paddingBottom: 24 }}>
        <section className="col gap12">
          <p className="t16">‘{title}’ {n}회 기준</p>
          <div className="dates">
            {dates.map((d) => {
              if (subFor) {
                const here = d === subFor;
                return (
                  <div key={d} className={`dchip${here ? ' warn' : ''}`} style={here ? { background: '#fff' } : { background: 'var(--soft)' }}>
                    <b>{md(d)}</b>
                    <small>{here ? entryOf(d, spot.walkMin) : (mainSpot?.name.split(' ')[0] ?? '기존')}</small>
                  </div>
                );
              }
              const ok = spot.availability.find((a) => a.date === d)?.ok;
              return (
                <div key={d} className={`dchip${ok ? '' : ' warn'}`}>
                  <b>{md(d)}</b>
                  <small>{ok ? entryOf(d, spot.walkMin) : '예약 불가'}</small>
                </div>
              );
            })}
          </div>
          {subFor && <p className="cap">{md(subFor)}에만 이 공간을 이용해요. 나머지 회차는 {mainSpot?.name ?? '기존 공간'}이에요</p>}

          {missing.map((d) => {
            const sub = suggest[d];
            return (
              <div key={d} className="card col gap12" style={{ padding: 16 }}>
                <div className="col gap6">
                  <div className="row" style={{ gap: 4 }}>
                    <Icon name="info-red" size={18} />
                    <span className="t14 red">{md(d)} 예약 불가</span>
                  </div>
                  <p className="l14">
                    {md(d)}에는 가장 가까운 대체 공간이 선택됐어요.
                    <br />
                    ‘변경’을 눌러 다른 공간을 선택할 수 있어요.
                  </p>
                </div>
                <div className="row" style={{ background: 'var(--orange50)', borderRadius: 8, padding: 12, gap: 12 }}>
                  <Photo src={sub ? photosOf(sub.id).thumb : undefined} h={52} w={52} />
                  <div className="col gap2 grow">
                    <span className="t14">{sub ? sub.name : '찾는 중…'}</span>
                    {sub && <Meta className="cap" items={[`도보 ${sub.walkMin}분`, `시간당 ${won(sub.regularHourly)}`]} />}
                  </div>
                  <button
                    className="link sm"
                    style={{ color: 'var(--orange)' }}
                    onClick={() => {
                      track('substitute_change_open', { date: d });
                      router.push(`/recurring/substitute/${d}`);
                    }}
                  >
                    변경 <Icon name="chevron-right-orange" size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </section>

        <SpotPhotos spot={spot} heroH={130} heroLabel={<Meta items={['입구', '길에서 본 모습']} />} />
        <PriceNotice hourly={spot.regularHourly} dayMax={spot.regularDayMax} unitMin={spot.unitMin} />
        <SpotSpecs spot={spot} />
        <CarFit spot={spot} />
      </div>

      <div className="bottom col gap12" style={{ alignItems: 'center' }}>
        {caseA && (
          <button
            className="btn btn-primary"
            onClick={() => {
              track('choose_spot_recurring', { case: 'A', spotId: spot.id });
              setRecurring({ substitutes: {} });
              goConfirm();
            }}
          >
            이 자리로 {n}회 예약하기
          </button>
        )}
        {subFor && (
          <button
            className="btn btn-primary"
            onClick={() => {
              track('substitute_chosen', { date: subFor, spotId: spot.id });
              setRecurring({ substitutes: { ...substitutes, [subFor]: spot.id } });
              goConfirm();
            }}
          >
            대체 자리 포함해서 {n}회 예약하기
          </button>
        )}
        {missing.length > 0 && (
          <>
            <button
              className="btn btn-primary"
              disabled={Object.keys(suggest).length < missing.length}
              onClick={() => {
                track('choose_spot_recurring', { case: "B'", spotId: spot.id });
                goConfirm();
              }}
            >
              대체 자리 포함해서 {n}회 예약하기
            </button>
            <button
              className="link"
              style={{ color: 'var(--g6)' }}
              onClick={() => {
                track('choose_spot_recurring', { case: 'B-skip', spotId: spot.id });
                setRecurring({ substitutes: {} });
                goConfirm(missing);
              }}
            >
              {n - missing.length}회만 예약하기
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function RecurringSpotPage() {
  return (
    <Suspense>
      <RecurringSpotInner />
    </Suspense>
  );
}
