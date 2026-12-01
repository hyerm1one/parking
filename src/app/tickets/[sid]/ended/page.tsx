'use client';

// R-3 종료 · 환불 안내
import { useParams, useRouter } from 'next/navigation';
import { Loading, StatusBar } from '@/components/ui';
import { CARD } from '@/lib/demo';
import { durLabel, fromMin, toMin, won } from '@/lib/format';
import { findSession, useTickets } from '@/lib/useTickets';

export default function Ended() {
  const { sid } = useParams<{ sid: string }>();
  const router = useRouter();
  const { list } = useTickets();
  const f = findSession(list, sid);
  if (!f) return (<div className="screen"><StatusBar /><Loading /></div>);
  const s = f.session;
  const endedAt = s.endedAt ?? '';
  const early = s.end ? toMin(s.end) - toMin(endedAt) : 0;
  return (
    <div className="screen">
      <StatusBar />
      <div className="scroll pad" style={{ paddingTop: 48 }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--soft)', display: 'grid', placeItems: 'center', fontSize: 26 }}>✓</div>
        <div className="h1">이용을 종료했어요</div>
        {early > 0 && <div className="cap">남은 {durLabel(early)} 요금을 환불해 드려요</div>}
        <div className="box mt24 col gap8" style={{ fontSize: 14 }}>
          <b>{s.spot.name}</b>
          <div className="between"><span className="muted">이용 시간</span><b>{s.entry} – {endedAt}</b></div>
          <div className="between"><span className="muted">실제 요금</span><b>{won(s.actualFee ?? 0)}</b></div>
          <div className="between"><span className="muted">환불 금액</span><b className="orange">{won(s.refund ?? 0)}</b></div>
          <div className="between"><span className="muted">환불 수단</span><b>카드 {CARD} · 3~5영업일</b></div>
        </div>
        <div className="box mt12">
          <b style={{ fontSize: 14 }}>방문 차량 등록이 끝났어요</b>
          <div className="cap">{fromMin(toMin(endedAt) + 10)}까지 출차해 주세요 · 넘으면 추가 요금이 생겨요</div>
        </div>
      </div>
      <div className="bottom plain">
        <button className="btn btn-primary" onClick={() => router.push('/notify/refund')}>확인</button>
      </div>
    </div>
  );
}
