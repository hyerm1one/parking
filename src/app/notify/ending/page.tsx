'use client';

// E-1 끝나기 20분 전 알림 (잠금 화면)
import { useRouter } from 'next/navigation';
import { Meta, StatusBar } from '@/components/ui';
import { useFlow } from '@/lib/flow';
import { useTickets } from '@/lib/useTickets';

export default function EndingNotice() {
  const router = useRouter();
  const { set, track } = useFlow();
  const { list } = useTickets();
  const s = list?.flatMap((b) => b.sessions).find((x) => x.status === 'ACTIVE');
  const sid = s?.id ?? null;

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
        <div className="app between">
          <span className="row" style={{ gap: 8 }}><i />P. Share</span>
          <span>지금</span>
        </div>
        <div className="col gap2">
          <span className="t16">주차 시간이 20분 남았어요</span>
          <Meta className="l14" items={[s?.spot.name ?? '큰길빌딩 지하 1층', `${s?.end ?? '21:30'}까지`]} />
        </div>
        <div className="acts">
          <button onClick={() => go('extend')} disabled={!sid}>연장하기</button>
          <button onClick={() => go(null)} disabled={!sid}>상세보기</button>
        </div>
      </div>
    </div>
  );
}
