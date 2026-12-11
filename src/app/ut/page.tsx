'use client';

// UT 진행자용 시작 화면: 참가자 ID 설정, 시나리오 바로가기, 초기화
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import TabBar from '@/components/TabBar';
import { StatusBar, Toast } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';

const SCENARIOS = [
  { key: 'task2', label: 'Task 2 · 단기 이용권 예약', desc: '홈 → 검색 → 카페 하루 신촌점 → 예약', path: '/' },
  { key: 'task1', label: 'Task 1 · 정기 이용권 예약', desc: '홈 → 정기 주차 → 캘린더 → 세브란스 외래 4회', path: '/' },
  { key: 'extend', label: '예약 이후 · 연장', desc: '끝나기 20분 전 알림(E-1)에서 시작', path: '/notify/ending' },
  { key: 'refund', label: '예약 이후 · 미리 종료 & 환불', desc: '이용 중 화면(R-1)에서 시작', path: '/tickets?tab=active' },
];

export default function UTPage() {
  const router = useRouter();
  const { participantId, setParticipantId, reset, set, track } = useFlow();
  const [pid, setPid] = useState(participantId);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => setPid(participantId), [participantId]);

  const start = async (key: string, path: string) => {
    const id = pid.trim() || participantId;
    setParticipantId(id);
    await api('/api/ut/reset', { body: { pid: id } });
    reset();
    if (key === 'refund') set({ demoNow: '20:20' });
    track('task_start', { task: key });
    router.push(path);
  };

  return (
    <div className="screen">
      <StatusBar />
      <div className="nav"><h1>UT 진행</h1></div>
      <div className="scroll pad" style={{ paddingBottom: 24 }}>
        <div className="cap" style={{ lineHeight: 1.6 }}>
          참가자마다 ID를 넣고 시나리오를 시작하세요. 시작하면 그 참가자의 예약이 초기화되고, 이후 화면 이동과 탭이 기록돼요.
        </div>
        <div className="select-box mt16" style={{ paddingBottom: 10 }}>
          <label>참가자 ID</label>
          <input value={pid} onChange={(e) => setPid(e.target.value)} placeholder="예: P01" style={{ border: 0, outline: 'none', fontSize: 18, fontWeight: 700, width: '100%' }} />
        </div>
        <div className="col gap8 mt16">
          {SCENARIOS.map((s) => (
            <button key={s.key} className="card" style={{ padding: 14, textAlign: 'left' }} onClick={() => start(s.key, s.path)}>
              <b>{s.label}</b>
              <div className="cap">{s.desc}</div>
            </button>
          ))}
        </div>
        <button
          className="btn btn-outline mt24"
          onClick={async () => {
            await api('/api/ut/reset', { body: { pid: participantId, clearEvents: true } });
            reset();
            setToast('예약과 기록을 모두 지웠어요');
          }}
        >
          현재 참가자 기록까지 초기화
        </button>
        <a href="/admin" className="link" style={{ display: 'block', textAlign: 'center', marginTop: 16 }}>UT 기록 보기 (/admin)</a>
      </div>
      <TabBar active="all" />
      <Toast text={toast} onDone={() => setToast(null)} />
    </div>
  );
}
