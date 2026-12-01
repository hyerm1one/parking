'use client';

// T1-0 정기 일정 방식 선택 + T1-0a modal 캘린더 앱 불러오기
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Nav, StatusBar } from '@/components/ui';
import { useFlow } from '@/lib/flow';
import { CALENDAR_APPS } from '@/lib/demo';

export default function RecurringStart() {
  const router = useRouter();
  const { setRecurring, track } = useFlow();
  const [choice, setChoice] = useState<'calendar' | 'manual'>('calendar');
  const [modal, setModal] = useState(false);
  const [app, setApp] = useState('iphone');

  return (
    <div className="screen">
      <StatusBar />
      <Nav title="정기 이용권 만들기" onBack={() => router.push('/')} />
      <div className="scroll pad">
        <div className="h1">어떤 일정으로 반복할까요?</div>
        <div className="cap" style={{ fontSize: 13, lineHeight: 1.5 }}>회차 날짜를 먼저 정해야, 모든 회차에 쓸 수 있는 자리를 찾아 드릴 수 있어요</div>
        <div className="col gap12 mt24">
          <Option on={choice === 'calendar'} icon="31" title="캘린더에서 불러오기" badge="추천" desc="진료·수업처럼 캘린더에 이미 있는 일정의 날짜와 시간을 그대로 가져와요" onClick={() => setChoice('calendar')} />
          <Option on={choice === 'manual'} icon="↻" title="직접 정하기" desc={'"2주마다", "매주 화요일"처럼 반복 규칙과 회차 수를 직접 정해요'} onClick={() => setChoice('manual')} />
        </div>
      </div>
      <div className="bottom plain">
        <button
          className="btn btn-primary"
          onClick={() => {
            track('recurring_method', { method: choice });
            if (choice === 'calendar') setModal(true);
            else {
              setRecurring({ method: 'interval' });
              router.push('/recurring/manual');
            }
          }}
        >
          {choice === 'calendar' ? '캘린더 불러오기' : '직접 정하기'}
        </button>
      </div>

      {modal && (
        <div className="overlay center" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="h2">캘린더 앱 불러오기</div>
            <div className="cap mt8" style={{ lineHeight: 1.5 }}>
              일정을 가져올 캘린더를 골라 주세요.
              <br />
              사용하는 캘린더가 옵션에 없다면 ‘직접 정하기’로 예약해주세요.
            </div>
            <div className="col mt16">
              {CALENDAR_APPS.map((c) => (
                <button key={c.id} className="item" style={{ textAlign: 'left', borderBottom: '1px solid var(--soft)' }} onClick={() => setApp(c.id)}>
                  <span className="icon-box" style={{ fontWeight: 700 }}>{c.icon}</span>
                  <span className="grow" style={{ fontWeight: 500 }}>{c.name}</span>
                  {c.needsLink && <span className="cap">계정 연결 필요</span>}
                  <span className={`radio${app === c.id ? ' on' : ''}`} />
                </button>
              ))}
            </div>
            <div className="row mt16" style={{ gap: 8 }}>
              <button className="btn btn-secondary" onClick={() => setModal(false)}>취소</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  track('calendar_import', { app });
                  setRecurring({ method: 'calendar' });
                  router.push('/recurring/calendar');
                }}
              >
                불러오기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Option({ on, icon, title, badge, desc, onClick }: { on: boolean; icon: string; title: string; badge?: string; desc: string; onClick: () => void }) {
  return (
    <button className={`card row${on ? ' selected' : ''}`} style={{ padding: 16, textAlign: 'left', alignItems: 'flex-start', gap: 12 }} onClick={onClick}>
      <span className="icon-box" style={{ fontWeight: 700, color: 'var(--ink)' }}>{icon}</span>
      <div className="grow">
        <div className="row" style={{ gap: 6 }}>
          <b style={{ fontSize: 16 }}>{title}</b>
          {badge && <span className="badge orange">{badge}</span>}
        </div>
        <div className="cap mt8" style={{ fontSize: 13, lineHeight: 1.5 }}>{desc}</div>
      </div>
      <span className={`radio${on ? ' on' : ''}`} />
    </button>
  );
}
