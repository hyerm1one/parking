'use client';

// E-1 끝나기 20분 전 알림 (잠금 화면)
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { StatusBar } from '@/components/ui';
import { useFlow } from '@/lib/flow';
import { useTickets } from '@/lib/useTickets';

export default function EndingNotice() {
  const router = useRouter();
  const { set, track } = useFlow();
  const { list } = useTickets();
  const [sid, setSid] = useState<string | null>(null);
  useEffect(() => {
    const s = list?.flatMap((b) => b.sessions).find((x) => x.status === 'ACTIVE');
    if (s) setSid(s.id);
  }, [list]);

  const go = (sheet: 'extend' | null) => {
    if (!sid) return;
    track('notification_tap', { type: 'ending', action: sheet ?? 'detail' });
    set({ demoNow: '21:10', openSheet: sheet });
    router.push(`/tickets/${sid}`);
  };

  return (
    <div className="screen lock">
      <StatusBar dark />
      <div className="date">11월 27일 금요일</div>
      <div className="time">21:10</div>
      <div className="noti">
        <div className="between cap"><b style={{ color: 'var(--ink)' }}>주차 앱</b><span>지금</span></div>
        <div style={{ fontWeight: 700, marginTop: 6 }}>주차 시간이 20분 남았어요</div>
        <div className="cap">큰길 OO빌딩 지하 1층 · 21:30까지</div>
        <div className="row mt12" style={{ gap: 8 }}>
          <button className="btn btn-primary" style={{ height: 40, fontSize: 14 }} onClick={() => go('extend')} disabled={!sid}>연장하기</button>
          <button className="btn btn-secondary" style={{ height: 40, fontSize: 14 }} onClick={() => go(null)} disabled={!sid}>상세보기</button>
        </div>
      </div>
    </div>
  );
}
