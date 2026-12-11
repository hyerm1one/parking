'use client';

// E-2 / R-1 이용 중  +  E-3 연장 시트  +  R-2 미리 종료 확인 시트
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Info, Loading, Meta, Nav, StatusBar, Toast } from '@/components/ui';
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

  if (!found) return (<div className="screen grouped"><StatusBar /><Nav title="예약 내역" />{list ? <div className="spinner">이용권을 찾을 수 없어요</div> : <Loading />}</div>);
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

  const used = toMin(now) - toMin(s.entry);
  const pct = Math.min(100, Math.max(0, (used / (toMin(end) - toMin(s.entry))) * 100));
  const newEnd = fromMin(toMin(end) + ext);
  const extFee = Math.ceil(ext / 30) * half;

  return (
    <div className="screen grouped">
      <StatusBar />
      <Nav title="예약 내역" onBack={() => router.push('/tickets')} />
      <div className="scroll pad col gap12" style={{ paddingTop: 8, paddingBottom: 24 }}>
        <div className="card col gap16" style={{ padding: 20 }}>
          <div className="col gap8">
            <div className="row" style={{ gap: 8 }}>
              <span className="tag blue">이용 중</span>
              <span className="l14">오늘 {s.entry}부터</span>
            </div>
            <span className="h3">{s.spot.name}</span>
          </div>
          <div className="col gap4">
            <p className="display">{remain > 0 ? `${durLabel(remain)} 남았어요` : '이용 시간이 끝났어요'}</p>
            <Meta className="l14" items={[`${end}까지`, s.end ? '예약 종료 시간' : '최대 이용 가능 시각']} />
          </div>
          <div style={{ height: 8, background: 'var(--soft)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ height: '100%', background: 'var(--blue500)', borderRadius: 4, width: `${pct}%` }} />
          </div>
          <div className="divider" />
          <div className="pair">
            <span>현재 이용 요금</span>
            <span>약 {won(feeNow)}</span>
          </div>
        </div>
        <div className="card between" style={{ padding: '16px 20px' }}>
          <span className="b16" style={{ color: 'var(--g6)' }}>방문 확인증</span>
          <Meta className="t16" items={[b.vehiclePlate, `${end}까지`]} />
        </div>
        {remain > 30 && (
          <div className="card col gap4" style={{ padding: '16px 20px' }}>
            <div className="pair">
              <span>결제 완료 금액</span>
              <span>{won(paid)}</span>
            </div>
            <Info>일찍 나가면 남은 시간만큼 환불돼요</Info>
          </div>
        )}
        <p className="cap faint" style={{ textAlign: 'center', marginTop: 8 }}>
          데모 현재 시각 {now} ·{' '}
          <button className="link sm" style={{ fontSize: 12 }} onClick={() => set({ demoNow: now === '20:20' ? '21:10' : '20:20' })}>
            {now === '20:20' ? '21:10으로' : '20:20으로'} 바꾸기
          </button>
        </p>
      </div>
      <div className="bottom split" style={{ background: 'var(--grouped)' }}>
        <button className={`btn ${remain > 30 ? 'btn-secondary' : 'btn-primary'}`} onClick={() => { track('open_extend'); setSheet('extend'); }}>
          연장하기
        </button>
        {remain > 30 && (
          <button className="btn btn-primary" onClick={() => { track('open_early_end'); setSheet('end'); }}>
            이용 종료하기
          </button>
        )}
      </div>

      {sheet === 'extend' && (
        <div className="overlay" onClick={() => setSheet(null)}>
          <div className="sheet col gap20" style={{ paddingTop: 12 }} onClick={(e) => e.stopPropagation()}>
            <span className="grabber" />
            <p className="h2">얼마나 연장할까요?</p>
            <div className="chips">
              {[30, 60, 90].map((m) => (
                <button key={m} className={`chip${ext === m ? ' on' : ''}`} disabled={!extOptions.includes(m)} style={{ opacity: extOptions.includes(m) ? 1 : 0.35 }} onClick={() => setExt(m)}>
                  +{durLabel(m)}
                </button>
              ))}
            </div>
            <div className="box col gap4" style={{ padding: 16 }}>
              <span className="t14">{s.allowedUntil}까지 연장할 수 있어요</span>
              <span className="l14">{s.allowedUntil}부터 다음 예약이 있어요</span>
            </div>
            <div className="card col gap12" style={{ padding: 16 }}>
              <div className="pair">
                <span>출차 시간</span>
                <span>
                  {end} → <span className="blue">{newEnd}</span>
                </span>
              </div>
              <div className="pair">
                <span>추가 요금</span>
                <span>+{won(extFee)}</span>
              </div>
            </div>
            <p className="cap" style={{ background: 'var(--soft)', borderRadius: 8, padding: '10px 12px' }}>방문 차량 등록도 {newEnd}까지 연장돼요</p>
            <button className="btn btn-primary" disabled={busy || !extOptions.includes(ext)} onClick={doExtend}>
              {won(extFee)} 결제하고 연장하기
            </button>
          </div>
        </div>
      )}

      {sheet === 'end' && (
        <div className="overlay" onClick={() => setSheet(null)}>
          <div className="sheet col gap20" style={{ paddingTop: 12 }} onClick={(e) => e.stopPropagation()}>
            <span className="grabber" />
            <p className="h2">주차 이용을 종료할까요?</p>
            <div className="box col gap4" style={{ padding: 16 }}>
              <span className="t14">{now}에 이용이 끝나요</span>
              {remain > 0 && <span className="l14">미리 정한 {end}보다 {durLabel(remain)} 일찍 나가요</span>}
            </div>
            <div className="card col gap12" style={{ padding: 16 }}>
              <div className="pair">
                <span>이용 시간</span>
                <Meta items={[`${s.entry} → ${now}`, durLabel(used)]} />
              </div>
              <div className="pair">
                <span>기존 결제 금액</span>
                <span>{won(paid)}</span>
              </div>
              <div className="pair">
                <span>실제 이용 요금</span>
                <span>{won(actual)}</span>
              </div>
              <div className="divider" />
              <div className="pair">
                <span style={{ color: 'var(--ink)', fontWeight: 600 }}>예상 환불 금액</span>
                <span className="blue" style={{ fontSize: 18 }}>{won(refund)}</span>
              </div>
            </div>
            <div className="col gap8">
              <p className="l14">결제한 카드 {CARD}로 3~5영업일 안에 환불돼요</p>
              <Info>이용 종료 후 10분 이내에 출차해 주세요</Info>
            </div>
            <div className="col gap12" style={{ alignItems: 'center' }}>
              <button className="btn btn-primary" disabled={busy} onClick={doEnd}>
                이용 종료하고 환불받기
              </button>
              <button className="link" style={{ color: 'var(--g6)' }} onClick={() => setSheet(null)}>
                계속 이용하기
              </button>
            </div>
          </div>
        </div>
      )}
      <Toast text={toast} onDone={() => setToast(null)} />
    </div>
  );
}
