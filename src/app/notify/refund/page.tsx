'use client';

// R-4 환불 완료 알림 (잠금 화면)
import { useRouter } from 'next/navigation';
import { StatusBar } from '@/components/ui';
import { CARD } from '@/lib/demo';
import { won } from '@/lib/format';
import { useTickets } from '@/lib/useTickets';

export default function RefundNotice() {
  const router = useRouter();
  const { list } = useTickets();
  const s = list?.flatMap((b) => b.sessions).find((x) => x.status === 'ENDED');
  return (
    <div className="screen lock">
      <StatusBar dark />
      <div className="date">12월 1일 화요일</div>
      <div className="time">10:02</div>
      <div className="noti">
        <div className="between cap"><b style={{ color: 'var(--ink)' }}>주차 앱</b><span>지금</span></div>
        <div style={{ fontWeight: 700, marginTop: 6 }}>{won(s?.refund ?? 0)}이 환불됐어요</div>
        <div className="cap">{s?.spot.name ?? ''} · 카드 {CARD}</div>
        <div className="row mt12" style={{ gap: 8 }}>
          <button className="btn btn-primary" style={{ height: 40, fontSize: 14 }} onClick={() => router.push('/tickets')}>이용 내역 보기</button>
          <button className="btn btn-secondary" style={{ height: 40, fontSize: 14 }} onClick={() => router.push('/')}>닫기</button>
        </div>
      </div>
    </div>
  );
}
