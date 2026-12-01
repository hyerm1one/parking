'use client';

// E-2 / R-1 이용 중  +  E-3 연장 시트  +  R-2 미리 종료 확인 시트
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loading, Nav, StatusBar, Toast } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { CARD } from '@/lib/demo';
import { durLabel, feeFor, fromMin, toMin, won } from '@/lib/format';
import { findSession, useTickets } from '@/lib/useTickets';

export default function TicketDetail() {
  const { sid } = useParams<{ sid: string }>();
  const router = useRouter();
  const { state, set, track } = useFlow();
  const { list } = useTickets();
  const [sheet, setSheet] = useState<'extend' | 'end' | null>(null);
  const [ext, setExt] = useState(60);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (state.openSheet) {
      setSheet(state.openSheet);
      set({ openSheet: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.openSheet]);

  const found = findSession(list, sid);
  const ended = found?.session.status === 'ENDED';
  useEffect(() => {
    if (ended) router.replace(`/tickets/${sid}/ended`);
  }, [ended, router, sid]);

  if (!found) return (<div className="screen"><StatusBar /><Nav title="내 이용권" />{list ? <div className="spinner">이용권을 찾을 수 없어요</div> : <Loading />}</div>);
  const { session: s, booking: b } = found;
  if (ended) return null;

  const now = state.demoNow;
  const end = s.end ?? s.allowedUntil;
  const remain = toMin(end) - toMin(now);
  const feeNow = feeFor(toMin(now) - toMin(s.entry), s.hourly, s.dayMax);
  const paid = s.prepaid + s.extraPaid;
  const half = Math.round(s.spot.shortHourly / 2);
  const extOptions = [30, 60, 90].filter((m) => toMin(end) + m <= toMin(s.allowedUntil));
  const actual = feeFor(toMin(now) - toMin(s.entry), s.hourly, s.dayMax);
  const refund = Math.max(0, paid - actual);

  const doExtend = async () => {
    setBusy(true);
    try {
      await api(`/api/sessions/${s.id}/extend`, { body: { minutes: ext } });
      track('extend_done', { minutes: ext });
      router.push(`/tickets/${s.id}/extended`);
    } catch {
      setToast('연장하지 못했어요');
      setBusy(false);
    }
  };
  const doEnd = async () => {
    setBusy(true);
    try {
      await api(`/api/sessions/${s.id}/end`, { body: { at: now } });
      track('early_end_done', { at: now, refund });
      router.push(`/tickets/${s.id}/ended`);
    } catch {
      setToast('종료하지 못했어요');
      setBusy(false);
    }
  };

  return (
    <div className="screen">
      <StatusBar />
      <Nav title="내 이용권" onBack={() => router.push('/tickets')} />
      <div className="scroll pad" style={{ paddingBottom: 24 }}>
        <div className="between mt8">
          <span className="badge dark">이용 중</span>
          <span className="cap">오늘 {s.entry}부터</span>
        </div>
        <div className="h2 mt8">{s.spot.name}</div>
        <div className="box mt16">
          <div style={{ fontSize: 28, fontWeight: 700 }}>{remain > 0 ? `${durLabel(remain)} 남았어요` : '이용 시간이 끝났어요'}</div>
          <div className="cap">{end}까지 · {s.end ? '미리 정한 시간' : '최대 이용 가능 시각'}</div>
          <div style={{ height: 6, background: '#fff', borderRadius: 3, marginTop: 12, overflow: 'hidden' }}>
            <div style={{ height: '100%', background: 'var(--ink)', width: `${Math.min(100, Math.max(0, ((toMin(now) - toMin(s.entry)) / (toMin(end) - toMin(s.entry))) * 100))}%` }} />
          </div>
        </div>
        <div className="col gap8 mt16" style={{ fontSize: 14 }}>
          <div className="between"><span className="muted">지금까지 요금</span><b>약 {won(feeNow)}</b></div>
          <div className="between"><span className="muted">방문 확인증</span><b>{b.vehiclePlate} · {end}까지</b></div>
          <div className="between"><span className="muted">결제 완료 금액</span><b>{won(paid)}</b></div>
        </div>
        <div className="cap mt16" style={{ textAlign: 'center' }}>일찍 나가면 남은 시간만큼 환불돼요</div>
        <div className="cap faint mt8" style={{ textAlign: 'center', fontSize: 11 }}>
          데모 현재 시각 {now} ·{' '}
          <button className="link" style={{ fontSize: 11 }} onClick={() => set({ demoNow: now === '20:20' ? '21:10' : '20:20' })}>
            {now === '20:20' ? '21:10으로' : '20:20으로'} 바꾸기
          </button>
        </div>
      </div>
      <div className="bottom row" style={{ gap: 8 }}>
        <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { track('open_extend'); setSheet('extend'); }}>연장하기</button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { track('open_early_end'); setSheet('end'); }}>지금 나가기</button>
      </div>

      {sheet === 'extend' && (
        <div className="overlay" onClick={() => setSheet(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="grabber" />
            <div className="h2 mt12">얼마나 더 있을까요?</div>
            <div className="chips mt16">
              {[30, 60, 90].map((m) => (
                <button key={m} className={`chip${ext === m ? ' on' : ''}`} disabled={!extOptions.includes(m)} style={{ opacity: extOptions.includes(m) ? 1 : 0.35 }} onClick={() => setExt(m)}>
                  +{durLabel(m)}
                </button>
              ))}
            </div>
            <div className="cap mt8">{s.allowedUntil}까지 연장할 수 있어요 · {s.allowedUntil}부터 다음 예약이 있어요</div>
            <div className="box mt16 col gap8" style={{ fontSize: 14 }}>
              <div className="between"><span className="muted">나가는 시간</span><b>{end} → {fromMin(toMin(end) + ext)}</b></div>
              <div className="between"><span className="muted">추가 요금</span><b>+{won(Math.ceil(ext / 30) * half)}</b></div>
            </div>
            <div className="cap mt8">방문 차량 등록도 {fromMin(toMin(end) + ext)}까지 늘려 둘게요</div>
            <button className="btn btn-primary mt16" disabled={busy || !extOptions.includes(ext)} onClick={doExtend}>
              {won(Math.ceil(ext / 30) * half)} 내고 연장하기
            </button>
          </div>
        </div>
      )}

      {sheet === 'end' && (
        <div className="overlay" onClick={() => setSheet(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="grabber" />
            <div className="h2 mt12">지금 나가시겠어요?</div>
            <div className="cap mt8">{now}에 이용이 끝나요{remain > 0 ? ` · 미리 정한 ${end}보다 ${durLabel(remain)} 일찍 나가요` : ''}</div>
            <div className="box mt16 col gap8" style={{ fontSize: 14 }}>
              <div className="between"><span className="muted">이용 시간</span><b>{s.entry} - {now} · {durLabel(toMin(now) - toMin(s.entry))}</b></div>
              <div className="between"><span className="muted">미리 결제</span><b>{won(paid)}</b></div>
              <div className="between"><span className="muted">실제 요금</span><b>{won(actual)}</b></div>
              <div className="divider" style={{ margin: '4px 0' }} />
              <div className="between"><b>환불 예정</b><b className="orange">{won(refund)}</b></div>
            </div>
            <div className="cap mt8">결제한 카드 {CARD}로 3~5영업일 안에 환불돼요</div>
            <div className="cap mt8">종료하면 방문 등록도 끝나요 · 10분 안에 출차해 주세요</div>
            <button className="btn btn-primary mt16" disabled={busy} onClick={doEnd}>{won(refund)} 환불받고 나가기</button>
            <button className="btn btn-secondary mt8" onClick={() => setSheet(null)}>계속 이용하기</button>
          </div>
        </div>
      )}
      <Toast text={toast} onDone={() => setToast(null)} />
    </div>
  );
}
