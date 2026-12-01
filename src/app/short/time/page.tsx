'use client';

// B2-1a 날짜 · 이용 시간
import { useRouter } from 'next/navigation';
import MonthCalendar from '@/components/MonthCalendar';
import { Nav, StatusBar } from '@/components/ui';
import { useFlow } from '@/lib/flow';
import { DEMO_TODAY } from '@/lib/demo';

const DURATIONS: [string, number | null][] = [
  ['1시간', 60], ['2시간', 120], ['3시간', 180], ['5시간', 300], ['8시간', 480], ['12시간', 720], ['종일', null],
];

export default function TimePage() {
  const router = useRouter();
  const { state, setShort, setRecurring, track } = useFlow();
  const { date, durationMin } = state.short;
  const durKey = durationMin === null ? '종일' : DURATIONS.find((d) => d[1] === durationMin)?.[0];

  return (
    <div className="screen">
      <StatusBar />
      <Nav title="날짜 · 이용 시간" />
      <div className="scroll pad" style={{ paddingBottom: 24 }}>
        <MonthCalendar selected={[date]} minDate={DEMO_TODAY} today={DEMO_TODAY} onPick={(d) => setShort({ date: d })} />
        <div className="section-title">얼마나 세울 예정인가요?</div>
        <div className="chips">
          {DURATIONS.map(([label, min]) => (
            <button key={label} className={`chip${durKey === label ? ' on' : ''}`} onClick={() => setShort({ durationMin: min, endMode: min ? 'fixed' : 'open' })}>
              {label}
            </button>
          ))}
        </div>
        <div className="cap mt8">정하지 않아도 돼요. 출차할 때 쓴 만큼만 결제돼요.</div>
        <button
          className="box mt24 between"
          style={{ width: '100%', textAlign: 'left' }}
          onClick={() => {
            track('short_to_recurring', { from: 'B2-1a' });
            setRecurring({ destId: state.short.destId === 'severance' ? 'severance' : 'severance', spotId: null, substitutes: {}, skipDates: [] });
            router.push('/recurring');
          }}
        >
          <div>
            <div className="cap">이 근처 자주 오시나요?</div>
            <b style={{ fontSize: 14 }}>정기로 바꾸면 시간당 300원 할인</b>
          </div>
          <span style={{ fontSize: 13, fontWeight: 700 }}>정기 이용권 만들기 ›</span>
        </button>
      </div>
      <div className="bottom">
        <button className="btn btn-primary" onClick={() => router.push('/short/reserve')}>예약하기</button>
      </div>
    </div>
  );
}
