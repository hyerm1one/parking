'use client';

// R-4 환불 완료 알림 (잠금 화면)
import { useRouter } from 'next/navigation';
import { Meta, StatusBar } from '@/components/ui';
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
        <div className="app between">
          <span className="row" style={{ gap: 8 }}><i />P. Share</span>
          <span>지금</span>
        </div>
        <div className="col gap2">
          <span className="t16">{won(s?.refund ?? 0)}이 환불됐어요</span>
          <Meta className="l14" items={[s?.spot.name ?? '', `카드 ${CARD}`]} />
        </div>
        <div className="acts">
          <button onClick={() => router.push('/tickets')}>이용 내역 보기</button>
          <button onClick={() => router.push('/')}>닫기</button>
        </div>
      </div>
    </div>
  );
}
