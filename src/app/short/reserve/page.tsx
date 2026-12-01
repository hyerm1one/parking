'use client';

// T2-4 바로 예약 시트
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loading, Nav, StatusBar, Toast } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { DEMO_NOW, DEMO_TODAY, VEHICLE } from '@/lib/demo';
import { durLabel, fromMin, mdw, toMin, won } from '@/lib/format';
import type { BookingDTO, DestinationDTO, NearSpot } from '@/lib/types';

const roundUp30 = (t: string) => fromMin(Math.ceil(toMin(t) / 30) * 30);

export default function ReservePage() {
  const router = useRouter();
  const { ready, state, setShort, participantId, track } = useFlow();
  const { destId, spotId, date, durationMin, endMode, start } = state.short;
  const [spot, setSpot] = useState<NearSpot | null>(null);
  const [dest, setDest] = useState<DestinationDTO | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [customOpen, setCustomOpen] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!destId || !spotId) {
      router.replace('/');
      return;
    }
    api<NearSpot>(`/api/spots/${spotId}?dest=${destId}`).then(setSpot);
    api<DestinationDTO>(`/api/destinations/${destId}`).then(setDest);
  }, [ready, destId, spotId, router]);

  if (!spot || !dest) return (<div className="screen"><StatusBar /><Loading /></div>);

  const isToday = date === DEMO_TODAY;
  const base = isToday ? roundUp30(DEMO_NOW) : '09:00';
  const options = [0, 30, 60].map((d) => fromMin(toMin(base) + d));
  const startTime = start ?? (isToday ? DEMO_NOW : '09:00');
  const dur = durationMin ?? 180;
  const endTime = fromMin(Math.min(toMin(startTime) + dur, toMin(spot.maxUntil)));

  const submit = async () => {
    setBusy(true);
    try {
      const b = await api<BookingDTO>('/api/bookings', {
        body: { kind: 'SHORT', participantId, destId, spotId, date, start: startTime, durationMin: endMode === 'fixed' ? dur : null, endMode },
      });
      track('booking_completed', { kind: 'SHORT', bookingId: b.id, spotId, endMode });
      router.push(`/short/done/${b.id}`);
    } catch (e) {
      setToast('예약하지 못했어요. 다시 시도해 주세요.');
      setBusy(false);
    }
  };

  return (
    <div className="screen">
      <StatusBar />
      <Nav title="바로 예약" />
      <div className="subline">{spot.name} · {dest.name} 도보 {spot.walkMin}분 · {isToday ? '오늘' : mdw(date)}</div>
      <div className="scroll pad" style={{ paddingBottom: 24 }}>
        <div className="box">
          <div className="price3">
            <div><div className="l">시간당</div><div className="v">{won(spot.shortHourly)}</div></div>
            <div><div className="l">단위</div><div className="v">{spot.unitMin}분</div></div>
            <div><div className="l">최대 가격(일)</div><div className="v">{won(spot.dayMax)}</div></div>
          </div>
          <div className="cap mt8">출차할 때 쓴 만큼 자동 결제돼요</div>
        </div>

        <div className="section-title">시작 시각</div>
        <div className="chips">
          {isToday && (
            <button className={`chip${start === null ? ' on' : ''}`} onClick={() => setShort({ start: null })}>지금</button>
          )}
          {options.map((o) => (
            <button key={o} className={`chip${start === o ? ' on' : ''}`} onClick={() => setShort({ start: o })}>{o}</button>
          ))}
          <button className={`chip${start && !options.includes(start) ? ' on' : ''}`} onClick={() => setCustomOpen((v) => !v)}>
            {start && !options.includes(start) ? start : '시각 선택'}
          </button>
        </div>
        {customOpen && (
          <input
            type="time"
            step={600}
            className="mt8"
            style={{ height: 40, border: '1px solid var(--bd)', borderRadius: 10, padding: '0 10px' }}
            defaultValue={startTime}
            onChange={(e) => e.target.value && setShort({ start: e.target.value })}
          />
        )}
        <div className="cap mt8">예약 시각 ±30분 안에 들어오면 인정돼요</div>

        <div className="section-title">이용 종료 시간</div>
        <div className="seg">
          <button className={endMode === 'open' ? 'on' : ''} onClick={() => setShort({ endMode: 'open' })}>정하지 않기</button>
          <button className={endMode === 'fixed' ? 'on' : ''} onClick={() => setShort({ endMode: 'fixed', durationMin: dur })}>정하기</button>
        </div>
        {endMode === 'fixed' && (
          <div className="row mt12" style={{ gap: 8 }}>
            <div className="select-box grow">
              <label>이용</label>
              <select value={dur} onChange={(e) => setShort({ durationMin: Number(e.target.value) })}>
                {[60, 90, 120, 180, 240, 300, 480].map((m) => (
                  <option key={m} value={m}>{durLabel(m)}</option>
                ))}
              </select>
            </div>
            <div className="box" style={{ padding: '10px 14px', flex: 1 }}>
              <div className="cap">나가는 시간</div>
              <b>{endTime}</b>
            </div>
          </div>
        )}
        <div className="cap mt8">최대 {spot.maxUntil}까지 둘 수 있어요</div>
        <div className="cap mt8 muted" style={{ lineHeight: 1.5 }}>더 있고 싶으면 앱에서 30분씩 연장 · 일찍 나가면 남은 시간 환불 가능해요</div>

        <div className="box mt16 between">
          <div>
            <b style={{ fontSize: 15 }}>방문 차량 등록 · {VEHICLE.plate}</b>
            <div className="cap">{spot.access === 'auto' ? '예약하면 건물에 자동으로 등록돼요' : '경비실에 차 번호를 알려 두었어요'}</div>
          </div>
          <span className="cap" style={{ fontWeight: 700 }}>변경 ›</span>
        </div>
      </div>
      <div className="bottom plain">
        <button className="btn btn-primary" disabled={busy} onClick={submit}>{busy ? '예약 중…' : '예약하기'}</button>
      </div>
      <Toast text={toast} onDone={() => setToast(null)} />
    </div>
  );
}
