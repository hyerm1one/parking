'use client';

// B1 정기 주차 예약 · 일정 고르는 방법 + 캘린더 앱 선택 모달
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import RecurringBar from '@/components/RecurringBar';
import TabBar from '@/components/TabBar';
import { CalIcon, Icon, Info, Nav, StatusBar } from '@/components/ui';
import { useFlow } from '@/lib/flow';
import { CALENDAR_APPS } from '@/lib/demo';

export default function RecurringStart() {
  const router = useRouter();
  const { state, track, setRecurring } = useFlow();
  const [modal, setModal] = useState(false);
  const [app, setApp] = useState('iphone');
  const dates = state.recurring.sessions.map((s) => s.date);

  return (
    <div className="screen grouped">
      <StatusBar />
      <Nav title="정기 주차 예약" onBack={() => router.push('/')} />
      <div className="scroll pad col gap24" style={{ paddingTop: 16 }}>
        <p className="h1">어떤 일정에 주차가 필요한가요?</p>
        <div className="col gap10">
          <Row
            icon="calendar"
            title="캘린더에서 불러오기"
            onClick={() => {
              track('recurring_method', { method: 'calendar' });
              setModal(true);
            }}
          />
          <Row
            icon="face"
            title="일정 직접 선택"
            onClick={() => {
              track('recurring_method', { method: 'manual' });
              setRecurring({ method: 'interval' });
              router.push('/recurring/manual');
            }}
          />
        </div>
      </div>
      {dates.length > 0 && <RecurringBar dates={dates} onNext={() => router.push('/recurring/destination')} />}
      <TabBar active="recurring" />

      {modal && (
        <div className="overlay" onClick={() => setModal(false)}>
          <div className="sheet col gap24" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="col gap8">
              <p className="h2">어느 캘린더에서 불러올까요?</p>
              <Info>
                처음 한 번만 물어봐요. 고른 캘린더는 다음에도 그대로 불러와요.
                <br />
                폰 종류에 맞춰 기본값을 골라 두었어요.
              </Info>
            </div>
            <div className="col gap8">
              {CALENDAR_APPS.map((c) => (
                <button key={c.id} className={`card row${app === c.id ? ' selected' : ''}`} style={{ padding: '12px 16px', gap: 12, textAlign: 'left' }} onClick={() => setApp(c.id)}>
                  <CalIcon id={c.id} icon={c.icon} />
                  <span className="b16 grow">{c.name}</span>
                  {c.needsLink && <span className="cap faint">계정 연결 필요</span>}
                  <span className={`radio${app === c.id ? ' on' : ''}`} />
                </button>
              ))}
            </div>
            <div className="row" style={{ gap: 12 }}>
              <button className="btn btn-secondary" onClick={() => setModal(false)}>
                취소
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  track('calendar_import', { app });
                  setRecurring({ method: 'calendar' });
                  router.push(`/recurring/calendar?app=${app}`);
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

function Row({ icon, title, onClick }: { icon: string; title: string; onClick: () => void }) {
  return (
    <button className="row" style={{ background: '#fff', borderRadius: 8, padding: 16, gap: 12, textAlign: 'left' }} onClick={onClick}>
      <Icon name={icon} />
      <span className="t16 grow">{title}</span>
      <Icon name="chevron-right-gray" size={20} />
    </button>
  );
}
