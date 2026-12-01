'use client';

// T1-0b-1 간격 고정 / T1-0b-2 요일 고정 / T1-0b-3 직접 선택
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import MonthCalendar from '@/components/MonthCalendar';
import { Nav, StatusBar } from '@/components/ui';
import { useFlow } from '@/lib/flow';
import { DEMO_TODAY } from '@/lib/demo';
import { WEEKDAYS, addDays, addMonths, ampm, durLabel, fromMin, md, mdw, parseDate, toMin } from '@/lib/format';
import type { SessionInput } from '@/lib/types';

type Tab = 'interval' | 'weekday' | 'pick';
const INTERVALS: [string, (d: string, i: number) => string][] = [
  ['1주마다', (d, i) => addDays(d, 7 * i)],
  ['2주마다', (d, i) => addDays(d, 14 * i)],
  ['4주마다', (d, i) => addDays(d, 28 * i)],
  ['1개월마다', (d, i) => addMonths(d, i)],
  ['3개월마다', (d, i) => addMonths(d, 3 * i)],
];
const REPEATS = ['매주', '격주', '매월 첫째 주'] as const;
const STARTS = Array.from({ length: 29 }, (_, i) => fromMin(7 * 60 + i * 30)); // 07:00 ~ 21:00
const DURS = [60, 120, 180, 240, 300, 480];

type Override = { start: string; dur: number };

export default function ManualPage() {
  const router = useRouter();
  const { state, setRecurring, track } = useFlow();
  const [tab, setTab] = useState<Tab>(state.recurring.method === 'calendar' ? 'interval' : (state.recurring.method as Tab));
  const [interval, setInterval_] = useState('2주마다');
  const [dow, setDow] = useState(parseDate(DEMO_TODAY).getUTCDay());
  const [repeat, setRepeat] = useState<(typeof REPEATS)[number]>('매주');
  const [count, setCount] = useState(4);
  const [start, setStart] = useState('10:00');
  const [dur, setDur] = useState(180);
  const [overrides, setOverrides] = useState<Record<string, Override>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [picked, setPicked] = useState<Record<string, Override>>({
    [DEMO_TODAY]: { start: '10:00', dur: 180 },
  });

  const ruleDates = useMemo(() => {
    if (tab === 'interval') {
      const f = INTERVALS.find((x) => x[0] === interval)![1];
      return Array.from({ length: count }, (_, i) => f(DEMO_TODAY, i));
    }
    // 요일 고정
    let first = DEMO_TODAY;
    while (parseDate(first).getUTCDay() !== dow) first = addDays(first, 1);
    if (repeat === '매주') return Array.from({ length: count }, (_, i) => addDays(first, 7 * i));
    if (repeat === '격주') return Array.from({ length: count }, (_, i) => addDays(first, 14 * i));
    // 매월 첫째 주 해당 요일
    const out: string[] = [];
    let m = DEMO_TODAY.slice(0, 8) + '01';
    while (out.length < count) {
      let d = m;
      while (parseDate(d).getUTCDay() !== dow) d = addDays(d, 1);
      if (d >= DEMO_TODAY) out.push(d);
      m = addMonths(m, 1);
    }
    return out;
  }, [tab, interval, count, dow, repeat]);

  const sessions: (SessionInput & { dur: number })[] =
    tab === 'pick'
      ? Object.entries(picked)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([date, o]) => ({ date, start: o.start, end: fromMin(toMin(o.start) + o.dur), appointment: false, dur: o.dur }))
      : ruleDates.map((date) => {
          const o = overrides[date] ?? { start, dur };
          return { date, start: o.start, end: fromMin(toMin(o.start) + o.dur), appointment: false, dur: o.dur };
        });

  const rule =
    tab === 'interval' ? interval : tab === 'weekday' ? `${repeat === '매월 첫째 주' ? '매월 첫째' : repeat} ${WEEKDAYS[dow]}` : '직접 선택';
  const range = sessions.length ? `${md(sessions[0].date)} ~ ${md(sessions[sessions.length - 1].date)}` : '';
  const sameTime = sessions.every((s) => s.start === sessions[0]?.start && s.dur === sessions[0]?.dur);
  const timeLabel = sessions.length && sameTime && tab !== 'pick' ? ` · ${sessions[0].start}~${sessions[0].end}` : '';

  const next = () => {
    track('schedule_selected', { method: tab, rule, count: sessions.length });
    setRecurring({
      method: tab,
      title: '세브란스병원',
      destId: state.recurring.destId || 'severance',
      rule,
      sessions: sessions.map(({ dur: _d, ...s }) => s),
      spotId: null,
      substitutes: {},
      skipDates: [],
    });
    router.push('/recurring/results');
  };

  return (
    <div className="screen">
      <StatusBar />
      <Nav title="직접 정하기" />
      <div className="scroll pad" style={{ paddingBottom: 24 }}>
        <div className="h1">얼마나 자주 오세요?</div>
        <div className="seg mt12">
          {(
            [
              ['interval', '간격 고정'],
              ['weekday', '요일 고정'],
              ['pick', '직접 선택'],
            ] as [Tab, string][]
          ).map(([k, l]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setEditing(null); track('manual_tab', { tab: k }); }}>
              {l}
            </button>
          ))}
        </div>

        {tab === 'interval' && (
          <div className="chips mt16">
            {INTERVALS.map(([l]) => (
              <button key={l} className={`chip${interval === l ? ' on' : ''}`} onClick={() => setInterval_(l)}>{l}</button>
            ))}
          </div>
        )}

        {tab === 'weekday' && (
          <>
            <div className="row mt16" style={{ gap: 6 }}>
              {WEEKDAYS.map((w, i) => (
                <button key={w} className={`chip${dow === i ? ' on' : ''}`} style={{ flex: 1, padding: 0, justifyContent: 'center' }} onClick={() => setDow(i)}>{w}</button>
              ))}
            </div>
            <div className="chips mt8">
              {REPEATS.map((r) => (
                <button key={r} className={`chip${repeat === r ? ' on' : ''}`} onClick={() => setRepeat(r)}>{r}</button>
              ))}
            </div>
          </>
        )}

        {tab !== 'pick' && (
          <>
            <div className="between mt24">
              <div>
                <b>예약 횟수</b>
                <div className="cap faint">2~8회까지 선택 가능</div>
              </div>
              <div className="stepper">
                <button onClick={() => setCount((c) => Math.max(2, c - 1))} aria-label="줄이기">−</button>
                <span>{count}회</span>
                <button onClick={() => setCount((c) => Math.min(8, c + 1))} aria-label="늘리기">+</button>
              </div>
            </div>
            <div className="section-title">이용 시간</div>
            <TimeSelects start={start} dur={dur} onStart={(v) => { setStart(v); setOverrides({}); }} onDur={(v) => { setDur(v); setOverrides({}); }} />
          </>
        )}

        {tab === 'pick' && (
          <div className="mt16">
            <MonthCalendar
              selected={Object.keys(picked)}
              minDate={DEMO_TODAY}
              today={DEMO_TODAY}
              onPick={(d) =>
                setPicked((p) => {
                  const n = { ...p };
                  if (n[d]) delete n[d];
                  else if (Object.keys(n).length < 8) n[d] = { start: '10:00', dur: 180 };
                  return n;
                })
              }
            />
          </div>
        )}

        <div className="section-title">{tab === 'pick' ? '선택한 날짜' : '예약할 날짜'}</div>
        {tab === 'pick' && sessions.length === 0 && <div className="cap">달력에서 날짜를 눌러 추가해주세요</div>}
        <div className="col gap8">
          {sessions.map((s, i) =>
            tab === 'pick' ? (
              <div key={s.date} className="card row" style={{ padding: '10px 12px', gap: 8 }}>
                <b style={{ width: 78, fontSize: 14 }}>{mdw(s.date)}</b>
                <select className="grow" value={s.start} onChange={(e) => setPicked((p) => ({ ...p, [s.date]: { ...p[s.date], start: e.target.value } }))} style={selStyle}>
                  {STARTS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <span className="cap">~</span>
                <select
                  className="grow"
                  value={s.end ?? ''}
                  onChange={(e) => setPicked((p) => ({ ...p, [s.date]: { ...p[s.date], dur: Math.max(30, toMin(e.target.value) - toMin(p[s.date].start)) } }))}
                  style={selStyle}
                >
                  {STARTS.filter((t) => toMin(t) > toMin(s.start)).concat(['21:30', '22:00']).map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <button aria-label="삭제" onClick={() => setPicked((p) => { const n = { ...p }; delete n[s.date]; return n; })} className="faint">✕</button>
              </div>
            ) : (
              <div key={s.date} className="card" style={{ padding: '12px 14px' }}>
                <div className="row">
                  <span className="icon-box" style={{ width: 28, height: 28, borderRadius: '50%', fontWeight: 700, color: 'var(--ink)' }}>{i + 1}</span>
                  <div className="grow">
                    <div className="row" style={{ gap: 6 }}>
                      <b>{mdw(s.date)}</b>
                      {s.date === DEMO_TODAY && <span className="badge orange">방금 고른 날짜</span>}
                    </div>
                    <div className="cap">{s.start} ~ {s.end} · {durLabel(s.dur)}</div>
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={() => setEditing(editing === s.date ? null : s.date)}>
                    {editing === s.date ? '닫기' : '시간 변경'}
                  </button>
                </div>
                {editing === s.date && (
                  <div className="mt12">
                    <TimeSelects
                      start={s.start}
                      dur={s.dur}
                      onStart={(v) => setOverrides((o) => ({ ...o, [s.date]: { start: v, dur: s.dur } }))}
                      onDur={(v) => setOverrides((o) => ({ ...o, [s.date]: { start: s.start, dur: v } }))}
                    />
                  </div>
                )}
              </div>
            ),
          )}
        </div>
      </div>
      <div className="bottom split">
        <div className="grow">
          <b>{sessions.length}회 · {rule}</b>
          <div className="cap">{range}{timeLabel}</div>
        </div>
        <button className="btn btn-primary" disabled={sessions.length < 2} onClick={next}>자리 확인하기</button>
      </div>
    </div>
  );
}

const selStyle: React.CSSProperties = { border: '1px solid var(--bd)', borderRadius: 8, height: 34, padding: '0 6px', background: '#fff', minWidth: 0 };

function TimeSelects({ start, dur, onStart, onDur }: { start: string; dur: number; onStart: (v: string) => void; onDur: (v: number) => void }) {
  return (
    <div className="row" style={{ gap: 8 }}>
      <div className="select-box grow">
        <label>시작</label>
        <select value={start} onChange={(e) => onStart(e.target.value)}>
          {STARTS.map((t) => <option key={t} value={t}>{ampm(t)}</option>)}
        </select>
      </div>
      <div className="select-box grow">
        <label>이용</label>
        <select value={dur} onChange={(e) => onDur(Number(e.target.value))}>
          {DURS.map((m) => <option key={m} value={m}>{durLabel(m)}</option>)}
        </select>
      </div>
    </div>
  );
}

