'use client';

// B6 예약 내역: 예정 / 이용 중 / 지난 내역
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import TabBar from '@/components/TabBar';
import { Loading, Meta, StatusBar } from '@/components/ui';
import { useDestNames } from '@/lib/useDestNames';
import { DEMO_TODAY } from '@/lib/demo';
import { md } from '@/lib/format';
import { useTickets } from '@/lib/useTickets';
import type { BookingDTO } from '@/lib/types';

type Tab = 'upcoming' | 'active' | 'past';

function TicketsInner() {
  const { list } = useTickets();
  const params = useSearchParams();
  const highlight = params.get('new');
  const destNames = useDestNames();
  const active = list?.flatMap((b) => b.sessions.filter((s) => s.status === 'ACTIVE').map((s) => ({ b, s }))) ?? [];
  const past = list?.flatMap((b) => b.sessions.filter((s) => s.status === 'ENDED').map((s) => ({ b, s }))) ?? [];
  const upcoming = list?.filter((b) => b.kind !== 'DEMO_ACTIVE') ?? [];
  const [tab, setTab] = useState<Tab>((params.get('tab') as Tab) || 'upcoming');
  const recurring = upcoming.filter((b) => b.kind === 'RECURRING');
  const short = upcoming.filter((b) => b.kind === 'SHORT');

  const card = (b: BookingDTO) => {
    // 같은 자리 회차끼리 한 장 (대체 공간은 따로)
    const bySpot = new Map<string, typeof b.sessions>();
    for (const s of b.sessions) bySpot.set(s.spot.id, [...(bySpot.get(s.spot.id) ?? []), s]);
    return [...bySpot.values()].map((rows) => {
      const s = rows[0];
      const dest = b.destinationId ? destNames[b.destinationId] ?? '' : '';
      return (
        <div key={b.id + s.spot.id} className={`card col gap10${highlight === b.id ? ' selected' : ''}`} style={{ padding: 16 }}>
          <div className="col gap2">
            <span className="h3">{s.spot.name}</span>
            <Meta className="l14" items={[`${s.entry} 입차`, dest && `${dest} 도보 ${s.walkMin}분`]} />
          </div>
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
            {rows.map((x) => (
              <span key={x.id} className="tag orange" style={{ fontWeight: 500 }}>
                {x.date === DEMO_TODAY ? '오늘' : md(x.date)}
              </span>
            ))}
          </div>
        </div>
      );
    });
  };

  const counts = { upcoming: upcoming.length, active: active.length, past: past.length };

  return (
    <div className="screen grouped">
      <StatusBar />
      <div className="pad" style={{ paddingTop: 12 }}>
        <p className="h1">예약 내역</p>
        <div className="tabs mt8">
          {(
            [
              ['upcoming', '예정'],
              ['active', '이용 중'],
              ['past', '지난 내역'],
            ] as [Tab, string][]
          ).map(([k, l]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
              <span>
                {l}
                {counts[k] ? ` ${counts[k]}` : ''}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="divider" />
      <div className="scroll pad col gap16" style={{ paddingTop: 16, paddingBottom: 24 }}>
        {!list ? (
          <Loading />
        ) : tab === 'upcoming' ? (
          <>
            {upcoming.length === 0 && <div className="spinner">아직 예약한 내역이 없어요</div>}
            {recurring.length > 0 && (
              <section className="col gap10">
                <p className="t16">정기 주차</p>
                {recurring.flatMap(card)}
              </section>
            )}
            {short.length > 0 && (
              <section className="col gap10">
                <p className="t16">단기 주차</p>
                {short.flatMap(card)}
              </section>
            )}
          </>
        ) : (
          <>
            {(tab === 'active' ? active : past).length === 0 && <div className="spinner">{tab === 'active' ? '지금 이용 중인 주차가 없어요' : '지난 내역이 없어요'}</div>}
            {(tab === 'active' ? active : past).map(({ s }) => (
              <Link key={s.id} href={`/tickets/${s.id}`} className="card col gap8" style={{ padding: 16 }}>
                <div className="row" style={{ gap: 8 }}>
                  <span className={`tag ${s.status === 'ACTIVE' ? 'blue' : 'gray'}`}>{s.status === 'ACTIVE' ? '이용 중' : '이용 종료'}</span>
                  <span className="l14">오늘 {s.entry}부터</span>
                </div>
                <span className="h3">{s.spot.name}</span>
                <span className="l14">{s.status === 'ACTIVE' ? `${s.end}까지` : `${s.endedAt}에 종료 • 환불 ${s.refund?.toLocaleString()}원`}</span>
              </Link>
            ))}
          </>
        )}
      </div>
      <TabBar active="tickets" />
    </div>
  );
}

export default function TicketsPage() {
  return (
    <Suspense>
      <TicketsInner />
    </Suspense>
  );
}
