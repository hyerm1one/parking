'use client';

// B1-2 일정 직접 선택: 일정한 간격 / 특정 요일 / 일정 직접 선택
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import MonthCalendar from '@/components/MonthCalendar';
import RecurringBar from '@/components/RecurringBar';
import { Icon, Info, Nav, StatusBar } from '@/components/ui';
import { useFlow } from '@/lib/flow';
import { DEMO_TODAY } from '@/lib/demo';
import { WEEKDAYS, addDays, addMonths, fromMin, md, parseDate, wd } from '@/lib/format';

type Tab = 'interval' | 'weekday' | 'pick';
const INTERVALS: [string, string, (d: string, i: number) => string][] = [
  ['1주', '매주', (d, i) => addDays(d, 7 * i)],
  ['2주', '2주마다', (d, i) => addDays(d, 14 * i)],
  ['1개월', '매월', (d, i) => addMonths(d, i)],
  ['3개월', '3개월마다', (d, i) => addMonths(d, 3 * i)],
];
const REPEATS = ['매주', '격주', '매월 첫째 주'] as const;
const STARTS = Array.from({ length: 27 }, (_, i) => fromMin(8 * 60 + i * 30)); // 08:00 ~ 21:00

export default function ManualPage() {
  const router = useRouter();
  const { state, setRecurring, track } = useFlow();
  const [tab, setTab] = useState<Tab>(state.recurring.method === 'calendar' ? 'interval' : (state.recurring.method as Tab));
  const [interval, setInterval_] = useState('2주');
  const [dow, setDow] = useState(parseDate(DEMO_TODAY).getUTCDay());
  const [repeat, setRepeat] = useState<(typeof REPEATS)[number]>('매주');
  const [count, setCount] = useState(4);
  const [start, setStart] = useState('10:00');
  const [picked, setPicked] = useState<string[]>([DEMO_TODAY]);

  const dates = useMemo(() => {
    if (tab === 'pick') return [...picked].sort();
    if (tab === 'interval') {
      const f = INTERVALS.find((x) => x[0] === interval)![2];
      return Array.from({ length: count }, (_, i) => f(DEMO_TODAY, i));
    }
    let first = DEMO_TODAY;
    while (parseDate(first).getUTCDay() !== dow) first = addDays(first, 1);
    if (repeat === '매주') return Array.from({ length: count }, (_, i) => addDays(first, 7 * i));
    if (repeat === '격주') return Array.from({ length: count }, (_, i) => addDays(first, 14 * i));
    const out: string[] = [];
    let m = DEMO_TODAY.slice(0, 8) + '01';
    while (out.length < count) {
      let d = m;
      while (parseDate(d).getUTCDay() !== dow) d = addDays(d, 1);
      if (d >= DEMO_TODAY) out.push(d);
      m = addMonths(m, 1);
    }
    return out;
  }, [tab, interval, count, dow, repeat, picked]);

  const rule =
    tab === 'interval'
      ? INTERVALS.find((x) => x[0] === interval)![1]
      : tab === 'weekday'
        ? `${repeat === '매월 첫째 주' ? '매월 첫째' : repeat} ${WEEKDAYS[dow]}`
        : '직접 선택';

  const next = () => {
    track('schedule_selected', { method: tab, rule, count: dates.length });
    setRecurring({
      method: tab,
      title: state.recurring.title || '정기 방문',
      destId: state.recurring.destId || 'severance',
      rule,
      sessions: dates.map((date) => ({ date, start, appointment: true })),
      spotId: null,
      substitutes: {},
      skipDates: [],
    });
    router.push('/recurring/destination');
  };

  return (
    <div className="screen">
      <StatusBar />
      <Nav title="일정 직접 선택" />
      <div className="scroll pad col gap24" style={{ paddingTop: 8, paddingBottom: 24 }}>
        <p className="h1">얼마나 자주 방문하시나요?</p>
        <div className="seg">
          {(
            [
              ['interval', '일정한 간격'],
              ['weekday', '특정 요일'],
              ['pick', '일정 직접 선택'],
            ] as [Tab, string][]
          ).map(([k, l]) => (
            <button
              key={k}
              className={tab === k ? 'on' : ''}
              onClick={() => {
                setTab(k);
                track('manual_tab', { tab: k });
              }}
            >
              {l}
            </button>
          ))}
        </div>

        {tab === 'interval' && (
          <section className="col gap12">
            <p className="t16">방문 간격</p>
            <div className="chips">
              {INTERVALS.map(([l]) => (
                <button key={l} className={`chip${interval === l ? ' on' : ''}`} onClick={() => setInterval_(l)}>
                  {l}
                </button>
              ))}
            </div>
            <Info>오늘({md(DEMO_TODAY)})부터 {INTERVALS.find((x) => x[0] === interval)![1]} 같은 시각으로 예약해요</Info>
          </section>
        )}

        {tab === 'weekday' && (
          <section className="col gap12">
            <p className="t16">방문 요일</p>
            <div className="row" style={{ gap: 6 }}>
              {WEEKDAYS.map((w, i) => (
                <button key={w} className={`chip${dow === i ? ' on' : ''}`} style={{ flex: 1, padding: '10px 0' }} onClick={() => setDow(i)}>
                  {w}
                </button>
              ))}
            </div>
            <div className="chips">
              {REPEATS.map((r) => (
                <button key={r} className={`chip${repeat === r ? ' on' : ''}`} onClick={() => setRepeat(r)}>
                  {r}
                </button>
              ))}
            </div>
          </section>
        )}

        {tab === 'pick' && (
          <section className="col gap12">
            <p className="t16">방문 날짜</p>
            <MonthCalendar
              selected={picked}
              minDate={DEMO_TODAY}
              today={DEMO_TODAY}
              onPick={(d) => setPicked((p) => (p.includes(d) ? p.filter((x) => x !== d) : p.length < 8 ? [...p, d] : p))}
            />
            <Info>최대 8회까지 고를 수 있어요</Info>
          </section>
        )}

        {tab !== 'pick' && (
          <section className="between">
            <div className="col gap2">
              <p className="t16">예약 횟수</p>
              <p className="cap faint">2~8회까지 선택 가능</p>
            </div>
            <div className="stepper">
              <button disabled={count <= 2} onClick={() => setCount((c) => Math.max(2, c - 1))} aria-label="줄이기">
                <Icon name="minus" size={18} />
              </button>
              <span>{count}회</span>
              <button disabled={count >= 8} onClick={() => setCount((c) => Math.min(8, c + 1))} aria-label="늘리기">
                <Icon name="plus-dark" size={18} />
              </button>
            </div>
          </section>
        )}

        <section className="between">
          <p className="t16">방문 시각</p>
          <div className="select-box" style={{ width: 130 }}>
            <select value={start} onChange={(e) => setStart(e.target.value)} aria-label="방문 시각">
              {STARTS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="col gap12">
          <p className="t16">방문 예정일</p>
          {dates.length === 0 && <p className="cap">달력에서 날짜를 눌러 추가해 주세요</p>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {dates.map((d) => (
              <div key={d} className="dchip">
                <b>
                  {md(d)} <span style={{ fontWeight: 500, fontSize: 13, color: 'var(--g6)' }}>{wd(d)}</span>
                </b>
                <small>{start}</small>
              </div>
            ))}
          </div>
        </section>
      </div>
      <RecurringBar dates={dates} label={`${dates.length}회${tab === 'pick' ? '' : ` • ${rule}`}`} sub="" onNext={next} />
    </div>
  );
}
