'use client';

// T1-3-A 예약 확인 · 같은 자리  /  T1-3-B 예약 확인 · 대체 자리 포함
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loading, Nav, StatusBar, Toast } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { PAYMENTS } from '@/lib/demo';
import { entryTime, md } from '@/lib/format';
import { won } from '@/lib/format';
import { useRecurringSearch } from '@/lib/useRecurring';
import type { BookingDTO, RecurringSpot } from '@/lib/types';

type Row = { date: string; entry: string; until: string };

export default function ConfirmPage() {
  const router = useRouter();
  const { state, setRecurring, participantId, track } = useFlow();
  const { spots, dest } = useRecurringSearch();
  const r = state.recurring;
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [remember, setRemember] = useState(true);
  const [payKind, setPayKind] = useState<'easy' | 'card' | 'bank'>('easy');

  if (!spots || !dest) return (<div className="screen"><StatusBar /><Loading /></div>);
  const main = spots.find((s) => s.id === r.spotId);
  if (!main) return (<div className="screen"><StatusBar /><Nav /><div className="spinner">자리를 먼저 골라 주세요</div></div>);

  const used = r.sessions.filter((s) => !r.skipDates.includes(s.date));
  const groups = new Map<string, { spot: RecurringSpot; rows: Row[] }>();
  const unresolved: string[] = [];
  for (const s of used) {
    const sid = r.substitutes[s.date] ?? main.id;
    const sp = spots.find((x) => x.id === sid)!;
    const avail = sp.availability.find((a) => a.date === s.date);
    if (!avail?.ok) unresolved.push(s.date);
    const row = {
      date: s.date,
      entry: s.appointment ? entryTime(s.start, sp.walkMin) : s.start,
      until: s.end ?? avail?.allowedUntil ?? '17:30',
    };
    if (!groups.has(sid)) groups.set(sid, { spot: sp, rows: [] });
    groups.get(sid)!.rows.push(row);
  }
  const subGroups = [...groups.values()].filter((g) => g.spot.id !== main.id);
  const subNote = subGroups.map((g) => `${g.rows.map((x) => md(x.date)).join('·')}만 대체 자리 ${g.spot.name}`).join(' · ');
  const hasEnd = used.some((s) => s.end);

  const submit = async () => {
    setBusy(true);
    try {
      const b = await api<BookingDTO>('/api/bookings', {
        body: {
          kind: 'RECURRING',
          participantId,
          title: r.title,
          destId: r.destId,
          spotId: main.id,
          sessions: r.sessions,
          substitutes: r.substitutes,
          skipDates: r.skipDates,
          payment: payKind === 'easy' ? r.payment : payKind === 'card' ? '신용 · 체크카드' : '계좌이체',
        },
      });
      track('booking_completed', { kind: 'RECURRING', bookingId: b.id, sessions: b.sessions.length, substitutes: subGroups.length, skipped: r.skipDates.length });
      router.push(`/recurring/done/${b.id}`);
    } catch (e) {
      setToast(String(e).includes('409') ? '그 사이 자리가 찼어요. 자리를 다시 골라 주세요.' : '예약하지 못했어요. 다시 시도해 주세요.');
      setBusy(false);
    }
  };

  const block = (g: { spot: RecurringSpot; rows: Row[] }, isMain: boolean) => (
    <div key={g.spot.id} className="mt16">
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ background: 'var(--ink)', color: '#fff', padding: '12px 14px' }}>
          <b>{g.spot.name}</b>
          <div style={{ fontSize: 12, opacity: 0.75 }}>{dest.name} 도보 {g.spot.walkMin}분</div>
        </div>
        <div style={{ padding: '4px 14px 12px' }}>
          <table className="table">
            <thead>
              <tr><th>회차</th><th>입차</th><th>둘 수 있는 시각</th></tr>
            </thead>
            <tbody>
              {g.rows.map((x) => (
                <tr key={x.date}>
                  <td><b>{md(x.date)}</b></td>
                  <td>{x.entry}</td>
                  <td>{x.until}까지</td>
                </tr>
              ))}
            </tbody>
          </table>
          {isMain && (
            <div className="cap mt8">
              {hasEnd ? '정한 시간 안에서 쓰고, 더 필요하면 앱에서 연장해요' : '끝 시간은 정하지 않아요'}
              {subNote ? ` · ${subNote}` : r.skipDates.length ? ` · ${r.skipDates.map(md).join('·')} 회차 제외` : ` · ${used.length}회 모두 같은 자리`}
            </div>
          )}
        </div>
      </div>
      <div className="box mt8">
        <div className="price3">
          <div><div className="l">정기 시간당</div><div className="v">{won(g.spot.regularHourly)}</div></div>
          <div><div className="l">단위</div><div className="v">{g.spot.unitMin}분</div></div>
          <div><div className="l">최대 가격(일)</div><div className="v">{won(g.spot.regularDayMax)}</div></div>
        </div>
        <div className="cap mt8">출차할 때 쓴 만큼 자동 결제돼요</div>
      </div>
    </div>
  );

  return (
    <div className="screen">
      <StatusBar />
      <Nav title="정기 이용권 만들기" />
      <div className="scroll pad" style={{ paddingBottom: 24 }}>
        {groups.has(main.id) && block(groups.get(main.id)!, true)}
        {subGroups.map((g) => block(g, false))}

        <div className="card mt24" style={{ padding: 14 }}>
          <div className="between"><b>결제 수단</b><span className="cap">출차 때 자동 결제</span></div>
          <button className="row mt12" style={{ width: '100%' }} onClick={() => setPayKind('easy')}>
            <span className={`radio${payKind === 'easy' ? ' on' : ''}`} /><b style={{ fontSize: 14 }}>간편결제</b>
          </button>
          {payKind === 'easy' && (
            <div className="chips mt8" style={{ paddingLeft: 30 }}>
              {PAYMENTS.easy.map((p) => (
                <button key={p} className={`chip${r.payment === p ? ' on' : ''}`} style={{ height: 30, fontSize: 12 }} onClick={() => setRecurring({ payment: p })}>{p}</button>
              ))}
            </div>
          )}
          <div className="divider" style={{ margin: '12px 0' }} />
          <button className="between" style={{ width: '100%' }} onClick={() => setPayKind('card')}>
            <span className="row"><span className={`radio${payKind === 'card' ? ' on' : ''}`} /><span style={{ fontSize: 14 }}>신용 · 체크카드</span></span>
            <span className="cap">카드 등록 ›</span>
          </button>
          <div className="divider" style={{ margin: '12px 0' }} />
          <button className="between" style={{ width: '100%' }} onClick={() => setPayKind('bank')}>
            <span className="row"><span className={`radio${payKind === 'bank' ? ' on' : ''}`} /><span style={{ fontSize: 14 }}>계좌이체</span></span>
            <span className="cap">계좌 연결 ›</span>
          </button>
        </div>
        <button className="row mt12" onClick={() => setRemember(!remember)}>
          <span className={`check${remember ? ' on' : ''}`} style={{ width: 18, height: 18, fontSize: 11 }}>{remember ? '✓' : ''}</span>
          <span className="cap">다음에도 이 결제 수단 사용</span>
        </button>

        {unresolved.length > 0 && (
          <div className="box mt16" style={{ background: 'var(--orange-bg)' }}>
            <b className="orange" style={{ fontSize: 14 }}>{unresolved.map(md).join(', ')} 자리가 비어 있지 않아요</b>
            <button className="cap" style={{ display: 'block', marginTop: 4, fontWeight: 700 }} onClick={() => router.push(`/recurring/substitute/${unresolved[0]}`)}>
              대체 자리 고르기 ›
            </button>
          </div>
        )}
      </div>
      <div className="bottom split">
        <div className="grow">
          <b>지금 결제 0원</b>
          <div className="cap">출차 때 쓴 만큼 자동 결제</div>
        </div>
        <button className="btn btn-primary" disabled={busy || unresolved.length > 0} onClick={submit}>{busy ? '예약 중…' : '예약하기'}</button>
      </div>
      <Toast text={toast} onDone={() => setToast(null)} />
    </div>
  );
}
