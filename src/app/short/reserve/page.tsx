'use client';

// A4 바로 예약 · 날짜와 시간을 한 화면에서 (원래 B2-1a + T2-4)
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon, Loading, Meta, PriceNotice, StatusBar, Toast } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { DEMO_NOW, DEMO_TODAY, VEHICLE } from '@/lib/demo';
import { addDays, durLabel, fromMin, md, mdw, toMin } from '@/lib/format';
import type { BookingDTO, DestinationDTO, NearSpot } from '@/lib/types';

const roundUp30 = (t: string) => fromMin(Math.ceil(toMin(t) / 30) * 30);
const DURATIONS = [60, 120, 180, 240];

export default function ReservePage() {
  const router = useRouter();
  const { ready, state, setShort, participantId, track } = useFlow();
  const { destId, spotId, date, durationMin, endMode, start } = state.short;
  const [spot, setSpot] = useState<NearSpot | null>(null);
  const [dest, setDest] = useState<DestinationDTO | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [timeOpen, setTimeOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!destId || !spotId) {
      router.replace('/');
      return;
    }
    api<NearSpot>(`/api/spots/${spotId}?dest=${destId}`).then(setSpot);
    api<DestinationDTO>(`/api/destinations/${destId}`).then(setDest);
  }, [ready, destId, spotId, router]);

  if (!spot || !dest)
    return (
      <div className="screen">
        <StatusBar />
        <Loading />
      </div>
    );

  const tomorrow = addDays(DEMO_TODAY, 1);
  const isToday = date === DEMO_TODAY;
  const otherDate = date !== DEMO_TODAY && date !== tomorrow;
  const base = isToday ? roundUp30(DEMO_NOW) : '09:00';
  const options = [0, 30].map((d) => fromMin(toMin(base) + d));
  const startTime = start ?? (isToday ? DEMO_NOW : '09:00');
  const custom = start !== null && !options.includes(start);
  const dur = durationMin ?? 120;
  const endTime = fromMin(Math.min(toMin(startTime) + dur, toMin(spot.maxUntil)));

  const submit = async () => {
    setBusy(true);
    try {
      const b = await api<BookingDTO>('/api/bookings', {
        body: { kind: 'SHORT', participantId, destId, spotId, date, start: startTime, durationMin: endMode === 'fixed' ? dur : null, endMode },
      });
      track('booking_completed', { kind: 'SHORT', bookingId: b.id, spotId, endMode });
      router.push(`/short/done/${b.id}`);
    } catch {
      setToast('예약하지 못했어요. 다시 시도해 주세요.');
      setBusy(false);
    }
  };

  const pickDate = (d: string) => setShort({ date: d, start: d === DEMO_TODAY ? null : '09:00' });

  return (
    <div className="screen">
      <StatusBar />
      <div className="row pad" style={{ alignItems: 'flex-start', gap: 12, paddingTop: 8 }}>
        <button onClick={() => router.back()} aria-label="뒤로">
          <Icon name="back" />
        </button>
        <div className="col gap4 grow">
          <p className="h3">예약할 날짜</p>
          <Meta className="l14" items={[spot.name, `${dest.name.replace(/ 신촌점$/, '')} 도보 ${spot.walkMin}분`]} />
        </div>
      </div>
      <div className="scroll pad col gap24" style={{ paddingTop: 28, paddingBottom: 24 }}>
        <PriceNotice hourly={spot.shortHourly} dayMax={spot.dayMax} unitMin={spot.unitMin} />

        <section className="col gap12">
          <p className="t16">날짜</p>
          <div className="chips">
            <button className={`chip${isToday ? ' on' : ''}`} onClick={() => pickDate(DEMO_TODAY)}>오늘 {md(DEMO_TODAY)}</button>
            <button className={`chip${date === tomorrow ? ' on' : ''}`} onClick={() => pickDate(tomorrow)}>내일 {md(tomorrow)}</button>
            <button className={`chip${otherDate ? ' on' : ''}`} onClick={() => setDateOpen((v) => !v)}>
              {otherDate ? mdw(date) : '다른 날짜'}
            </button>
          </div>
          {dateOpen && (
            <input
              type="date"
              min={DEMO_TODAY}
              defaultValue={date}
              style={{ height: 44, border: '1px solid var(--bd)', borderRadius: 8, padding: '0 12px' }}
              onChange={(e) => e.target.value && pickDate(e.target.value)}
            />
          )}
        </section>

        <section className="col gap12">
          <p className="t16">입차 시간</p>
          <div className="chips">
            {isToday && (
              <button className={`chip${start === null ? ' on' : ''}`} onClick={() => setShort({ start: null })}>
                지금
              </button>
            )}
            {options.map((o) => (
              <button key={o} className={`chip${start === o ? ' on' : ''}`} onClick={() => setShort({ start: o })}>
                {o}
              </button>
            ))}
            <button className={`chip${custom ? ' on' : ''}`} onClick={() => setTimeOpen((v) => !v)}>
              {custom ? start : '시각 선택'}
            </button>
          </div>
          {timeOpen && (
            <input
              type="time"
              step={600}
              style={{ height: 44, border: '1px solid var(--bd)', borderRadius: 8, padding: '0 12px' }}
              defaultValue={startTime}
              onChange={(e) => e.target.value && setShort({ start: e.target.value })}
            />
          )}
        </section>

        <section className="col gap12">
          <p className="t16">출차 시간</p>
          <div className="col gap10">
            <div className="seg">
              <button className={endMode === 'open' ? 'on' : ''} onClick={() => setShort({ endMode: 'open' })}>
                출차 시 결정
              </button>
              <button className={endMode === 'fixed' ? 'on' : ''} onClick={() => setShort({ endMode: 'fixed', durationMin: dur })}>
                출차 시간 지정
              </button>
            </div>
            {endMode === 'fixed' && (
              <div className="chips">
                {DURATIONS.map((m) => (
                  <button key={m} className={`chip${dur === m ? ' on' : ''}`} onClick={() => setShort({ durationMin: m })}>
                    {durLabel(m)}
                  </button>
                ))}
              </div>
            )}
            <p className="cap">{endMode === 'fixed' ? `${endTime}에 출차 · ` : ''}최대 {spot.maxUntil}까지 둘 수 있어요</p>
          </div>
        </section>

        <div className="box row" style={{ gap: 10 }}>
          <div className="col gap6 grow">
            <Meta className="t14" items={['방문 차량 등록', VEHICLE.plate]} />
            <p className="cap">{spot.access === 'auto' ? '건물에 자동으로 등록해 드려요' : '경비실에 차 번호를 알려 드려요'}</p>
          </div>
          <span className="link">
            변경 <Icon name="chevron-right" size={18} />
          </span>
        </div>
      </div>
      <div className="bottom">
        <button className="btn btn-primary" disabled={busy} onClick={submit}>
          {busy ? '예약 중…' : '예약하기'}
        </button>
      </div>
      <Toast text={toast} onDone={() => setToast(null)} />
    </div>
  );
}
