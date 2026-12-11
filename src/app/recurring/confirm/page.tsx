'use client';

// B4 예약 확인 · 같은 자리  /  B4′ 대체 자리 포함
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Checkbox, Icon, Info, Loading, Meta, Nav, PriceBoxes, StatusBar, Toast } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { PAYMENTS } from '@/lib/demo';
import { entryTime, md } from '@/lib/format';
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

  if (!spots || !dest) return (<div className="screen grouped"><StatusBar /><Loading /></div>);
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
  const subNote = subGroups.map((g) => `${g.rows.map((x) => md(x.date)).join('·')}만 대체 주차 공간 ${g.spot.name}`).join(', ');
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

  const destShort = dest.name;

  const block = (g: { spot: RecurringSpot; rows: Row[] }, isMain: boolean) => (
    <div key={g.spot.id} className="col gap8">
      <div className="card col gap12" style={{ padding: 16 }}>
        <div className="col gap2">
          <span className="h3">{g.spot.name}</span>
          <span className="l14">{destShort} 도보 {g.spot.walkMin}분</span>
        </div>
        <div className="col">
          <div className="row" style={{ padding: '6px 0', borderBottom: '1px solid var(--line)' }}>
            <span className="cap" style={{ width: 72 }}>날짜</span>
            <span className="cap" style={{ width: 72 }}>시작</span>
            <span className="cap grow">이용 가능</span>
          </div>
          {g.rows.map((x) => (
            <div key={x.date} className="row" style={{ padding: '8px 0' }}>
              <span className="t14" style={{ width: 72 }}>{md(x.date)}</span>
              <span className="b14" style={{ width: 72 }}>{x.entry}</span>
              <span className="b14 grow">{x.until}까지</span>
              {!isMain && <span className="tag gray">{g.spot.name.split(' ')[0]}</span>}
            </div>
          ))}
        </div>
        {isMain && (
          <Info>
            {hasEnd ? '정한 시간 안에서 쓰고, 더 필요하면 앱에서 연장해요' : '끝 시간은 정하지 않아요'}
            {subNote ? (
              <>
                <br />
                {subNote}
              </>
            ) : r.skipDates.length ? (
              <>
                <br />
                {r.skipDates.map(md).join(', ')} 회차는 빼고 예약해요
              </>
            ) : null}
          </Info>
        )}
      </div>
      <div className="card" style={{ padding: 12 }}>
        <PriceBoxes hourly={g.spot.regularHourly} dayMax={g.spot.regularDayMax} unitMin={g.spot.unitMin} soft />
      </div>
    </div>
  );

  const PayRow = ({ kind, label, action }: { kind: 'easy' | 'card' | 'bank'; label: string; action?: string }) => (
    <button className="row" style={{ width: '100%', gap: 10, padding: '4px 0', textAlign: 'left' }} onClick={() => setPayKind(kind)}>
      <span className={`radio${payKind === kind ? ' on' : ''}`} />
      <span className="b16 grow">{label}</span>
      {action && (
        <span className="link sm">
          {action} <Icon name="chevron-right" size={16} />
        </span>
      )}
    </button>
  );

  return (
    <div className="screen grouped">
      <StatusBar />
      <Nav title="정기 주차 예약" />
      <div className="scroll pad col gap20" style={{ paddingTop: 8, paddingBottom: 24 }}>
        {groups.has(main.id) && block(groups.get(main.id)!, true)}
        {subGroups.map((g) => block(g, false))}

        <div className="card col gap12" style={{ padding: 16 }}>
          <div className="between">
            <span className="t16">결제 수단</span>
            <span className="cap">출차 시 자동 결제</span>
          </div>
          <PayRow kind="easy" label="간편결제" />
          {payKind === 'easy' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, paddingLeft: 30 }}>
              {PAYMENTS.easy.map((p) => (
                <button
                  key={p}
                  className="b14"
                  style={{ height: 44, borderRadius: 8, border: r.payment === p ? '1.5px solid var(--blue300)' : '1px solid var(--bd)', background: r.payment === p ? 'var(--blue50)' : '#fff', fontWeight: r.payment === p ? 600 : 500 }}
                  onClick={() => setRecurring({ payment: p })}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
          <div className="divider" />
          <PayRow kind="card" label="신용·체크카드" action="카드 등록" />
          <div className="divider" />
          <PayRow kind="bank" label="계좌이체" action="계좌 연결" />
        </div>
        <button className="row" style={{ gap: 8 }} onClick={() => setRemember(!remember)}>
          <Checkbox on={remember} />
          <span className="b14">다음에도 이 결제 수단 사용</span>
        </button>

        {unresolved.length > 0 && (
          <div className="col gap6" style={{ background: 'var(--orange50)', borderRadius: 8, padding: 16 }}>
            <span className="t14 orange">{unresolved.map(md).join(', ')}에는 이 공간을 쓸 수 없어요</span>
            <button className="link sm" style={{ color: 'var(--orange)' }} onClick={() => router.push(`/recurring/substitute/${unresolved[0]}`)}>
              대체 주차 공간 고르기 <Icon name="chevron-right-orange" size={16} />
            </button>
          </div>
        )}
      </div>
      <div className="bottom split line">
        <div className="col gap2 grow">
          <Meta className="t16" items={['현재 결제 금액', '0원']} />
          <span className="cap">출차 시 자동 결제</span>
        </div>
        <button className="btn btn-primary" style={{ flex: 'none', width: 150 }} disabled={busy || unresolved.length > 0} onClick={submit}>
          {busy ? '예약 중…' : '예약하기'}
        </button>
      </div>
      <Toast text={toast} onDone={() => setToast(null)} />
    </div>
  );
}
