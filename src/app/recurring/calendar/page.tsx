'use client';

// B1 캘린더에서 불러온 일정 고르기
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import RecurringBar from '@/components/RecurringBar';
import { CalIcon, Checkbox, Icon, Meta, Nav, StatusBar } from '@/components/ui';
import { useFlow } from '@/lib/flow';
import { CALENDAR_APPS, CAL_SCHEDULES } from '@/lib/demo';
import { ymdDots } from '@/lib/format';

function CalendarPickInner() {
  const router = useRouter();
  const params = useSearchParams();
  const app = CALENDAR_APPS.find((a) => a.id === params.get('app')) ?? CALENDAR_APPS[0];
  const { setRecurring, track } = useFlow();
  const [openId, setOpenId] = useState(CAL_SCHEDULES[0].id);
  const [checked, setChecked] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(CAL_SCHEDULES.map((c) => [c.id, c.id === 'severance' ? c.dates : c.dates.slice(0, 4)])),
  );
  const sched = CAL_SCHEDULES.find((c) => c.id === openId)!;
  const sel = checked[openId] ?? [];
  const sorted = [...sel].sort();

  const toggle = (d: string) => setChecked((c) => ({ ...c, [openId]: sel.includes(d) ? sel.filter((x) => x !== d) : [...sel, d] }));

  return (
    <div className="screen grouped">
      <StatusBar />
      <Nav title="정기 주차 예약" />
      <div className="scroll pad col gap16" style={{ paddingTop: 8, paddingBottom: 24 }}>
        <div className="row" style={{ background: '#fff', borderRadius: 8, padding: '12px 16px', gap: 10 }}>
          <span className="icon-box" style={{ background: app.id === 'iphone' ? '#000' : undefined, color: app.id === 'iphone' ? '#fff' : undefined }}>{app.icon}</span>
          <span className="b14 grow">{app.name}에서 불러왔어요</span>
          <Link href="/recurring" className="link sm">
            변경 <Icon name="chevron-right" size={16} />
          </Link>
        </div>
        {CAL_SCHEDULES.map((c) => {
          const open = c.id === openId;
          return (
            <div key={c.id} className={`card${open ? ' selected' : ''}`} style={{ padding: 16 }}>
              <button className="row" style={{ width: '100%', textAlign: 'left', gap: 12, alignItems: 'flex-start' }} onClick={() => setOpenId(c.id)}>
                <span className={`radio${open ? ' on' : ''}`} style={{ marginTop: 2 }} />
                <div className="col gap2 grow">
                  <span className="t16">{c.title}</span>
                  <Meta className="l14" items={[...c.summary.split(' • '), `일정 ${c.dates.length}개`]} />
                </div>
              </button>
              {open && (
                <>
                  <div className="divider" style={{ margin: '14px 0 4px' }} />
                  <div className="col">
                    {c.dates.map((d) => {
                      const on = sel.includes(d);
                      return (
                        <button key={d} className="row" style={{ padding: '8px 0', gap: 10, textAlign: 'left' }} onClick={() => toggle(d)}>
                          <Checkbox on={on} />
                          <span className="b16 grow" style={{ color: on ? 'var(--normal)' : 'var(--g9)' }}>
                            {ymdDots(d)}
                          </span>
                          <span className="l14">{c.start}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          );
        })}
        <div className="row" style={{ justifyContent: 'center', gap: 6, paddingTop: 8 }}>
          <span className="l14">원하는 일정이 없나요?</span>
          <Link href="/recurring/manual" className="link sm">
            일정 직접 선택 <Icon name="chevron-right" size={16} />
          </Link>
        </div>
      </div>
      <RecurringBar
        dates={sorted}
        onNext={() => {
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
          router.push('/recurring/destination');
        }}
      />
    </div>
  );
}

export default function CalendarPick() {
  return (
    <Suspense>
      <CalendarPickInner />
    </Suspense>
  );
}
