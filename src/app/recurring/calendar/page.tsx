'use client';

// T1-0a 캘린더 일정 선택
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Nav, StatusBar } from '@/components/ui';
import { useFlow } from '@/lib/flow';
import { CAL_SCHEDULES, DEMO_TODAY } from '@/lib/demo';
import { md, ymdDots } from '@/lib/format';

export default function CalendarPick() {
  const router = useRouter();
  const { setRecurring, track } = useFlow();
  const [openId, setOpenId] = useState(CAL_SCHEDULES[0].id);
  const [checked, setChecked] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(CAL_SCHEDULES.map((c) => [c.id, c.id === 'severance' ? c.dates : c.dates.slice(0, 4)])),
  );
  const sched = CAL_SCHEDULES.find((c) => c.id === openId)!;
  const sel = checked[openId] ?? [];
  const sorted = [...sel].sort();

  const toggle = (d: string) =>
    setChecked((c) => ({ ...c, [openId]: sel.includes(d) ? sel.filter((x) => x !== d) : [...sel, d] }));

  return (
    <div className="screen">
      <StatusBar />
      <Nav title="캘린더에서 불러오기" />
      <div className="scroll pad" style={{ paddingBottom: 24 }}>
        <div className="h2 mt8" style={{ fontSize: 20 }}>캘린더의 정기 일정들을 불러왔어요</div>
        <div className="col gap12 mt16">
          {CAL_SCHEDULES.map((c) => {
            const open = c.id === openId;
            return (
              <div key={c.id} className={`card${open ? ' selected' : ''}`} style={{ padding: 14 }}>
                <button className="between" style={{ width: '100%', textAlign: 'left' }} onClick={() => setOpenId(c.id)}>
                  <div>
                    <b style={{ fontSize: 16 }}>{c.title}</b>
                    <div className="cap">{c.summary} · 일정 {c.dates.length}개</div>
                  </div>
                  <span className={`radio${open ? ' on' : ''}`} />
                </button>
                {open && (
                  <div className="col mt12">
                    {c.dates.map((d) => {
                      const on = sel.includes(d);
                      return (
                        <button key={d} className="row" style={{ padding: '9px 0', borderTop: '1px solid var(--soft)', textAlign: 'left' }} onClick={() => toggle(d)}>
                          <span className={`check${on ? ' on' : ''}`}>{on ? '✓' : ''}</span>
                          <span className="grow" style={{ fontWeight: 500, color: on ? 'var(--ink)' : 'var(--g9)' }}>{ymdDots(d)}</span>
                          {d === DEMO_TODAY ? <span className="badge orange">방금 고른 날짜</span> : <span className="cap">{c.start}</span>}
                        </button>
                      );
                    })}
                    <div className="cap mt8 faint">체크를 빼면 그 회차만 빠져요 · 앞으로 6개월 안의 일정을 보여 드려요</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="row mt24" style={{ justifyContent: 'center', gap: 6 }}>
          <span className="cap">찾는 일정이 없나요?</span>
          <Link href="/recurring/manual" className="cap" style={{ fontWeight: 700, color: 'var(--ink)' }}>직접 정하기 ›</Link>
        </div>
      </div>
      <div className="bottom split">
        <div className="grow">
          <b>{sel.length}회 선택됨</b>
          <div className="cap">{sorted.length ? `${md(sorted[0])} ~ ${md(sorted[sorted.length - 1])}` : '회차를 골라 주세요'}</div>
        </div>
        <button
          className="btn btn-primary"
          disabled={sel.length < 2}
          onClick={() => {
            track('schedule_selected', { method: 'calendar', schedule: sched.id, count: sel.length });
            setRecurring({
              method: 'calendar',
              title: sched.title,
              destId: sched.destId,
              rule: sched.summary,
              sessions: sorted.map((d) => ({ date: d, start: sched.start, appointment: true })),
              spotId: null,
              substitutes: {},
              skipDates: [],
            });
            router.push('/recurring/results');
          }}
        >
          자리 확인하기
        </button>
      </div>
    </div>
  );
}
