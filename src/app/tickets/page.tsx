'use client';

// 내 이용권: 이용 중 + 예약한 이용권
import Link from 'next/link';
import TabBar from '@/components/TabBar';
import { Loading, StatusBar } from '@/components/ui';
import { DEMO_TODAY } from '@/lib/demo';
import { md, mdw } from '@/lib/format';
import { useTickets } from '@/lib/useTickets';

export default function TicketsPage() {
  const { list } = useTickets();
  const active = list?.flatMap((b) => b.sessions.filter((s) => s.status === 'ACTIVE' || s.status === 'ENDED').map((s) => ({ b, s }))) ?? [];
  const upcoming = list?.filter((b) => b.kind !== 'DEMO_ACTIVE') ?? [];

  return (
    <div className="screen">
      <StatusBar />
      <div className="nav"><h1>내 이용권</h1></div>
      <div className="scroll pad" style={{ paddingBottom: 24 }}>
        {!list ? (
          <Loading />
        ) : (
          <>
            {active.map(({ s }) => (
              <Link key={s.id} href={`/tickets/${s.id}`} className="card" style={{ display: 'block', padding: 16, marginTop: 8 }}>
                <div className="between">
                  <span className={`badge ${s.status === 'ACTIVE' ? 'dark' : 'soft'}`}>{s.status === 'ACTIVE' ? '이용 중' : '이용 종료'}</span>
                  <span className="cap">오늘 {s.entry}부터</span>
                </div>
                <div className="h3 mt8">{s.spot.name}</div>
                <div className="cap">{s.status === 'ACTIVE' ? `${s.end}까지 · 미리 정한 시간` : `${s.endedAt}에 종료 · 환불 ${s.refund?.toLocaleString()}원`}</div>
              </Link>
            ))}

            <div className="section-title">예약한 이용권</div>
            {upcoming.length === 0 && <div className="cap">아직 예약한 이용권이 없어요</div>}
            <div className="col gap12">
              {upcoming.map((b) => (
                <div key={b.id} className="card" style={{ padding: 16 }}>
                  <div className="between">
                    <span className="badge soft">{b.kind === 'RECURRING' ? `정기 ${b.sessions.length}회` : '단기'}</span>
                    <span className="cap">{b.kind === 'RECURRING' ? b.title : ''}</span>
                  </div>
                  {b.kind === 'SHORT' ? (
                    <>
                      <div className="h3 mt8">{b.sessions[0].spot.name}</div>
                      <div className="cap">{b.sessions[0].date === DEMO_TODAY ? '오늘' : mdw(b.sessions[0].date)} {b.sessions[0].entry} 입차 · {b.sessions[0].end ? `${b.sessions[0].end} 출차` : `최대 ${b.sessions[0].allowedUntil}`}</div>
                    </>
                  ) : (
                    <div className="col gap4 mt8" style={{ fontSize: 14 }}>
                      {b.sessions.map((s) => (
                        <div key={s.id} className="between">
                          <span><b>{s.seq}회차</b> {md(s.date)} · {s.entry}</span>
                          <span className={s.isSubstitute ? 'orange cap' : 'cap'}>{s.spot.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      <TabBar active="tickets" />
    </div>
  );
}
