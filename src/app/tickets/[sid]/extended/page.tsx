'use client';

// E-4 연장 완료
import { useParams, useRouter } from 'next/navigation';
import { Loading, StatusBar } from '@/components/ui';
import { won } from '@/lib/format';
import { findSession, useTickets } from '@/lib/useTickets';

export default function Extended() {
  const { sid } = useParams<{ sid: string }>();
  const router = useRouter();
  const { list } = useTickets();
  const f = findSession(list, sid);
  if (!f) return (<div className="screen"><StatusBar /><Loading /></div>);
  const s = f.session;
  return (
    <div className="screen">
      <StatusBar />
      <div className="scroll pad" style={{ paddingTop: 48 }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--soft)', display: 'grid', placeItems: 'center', fontSize: 26 }}>✓</div>
        <div className="h1">{s.end}까지 연장했어요</div>
        <div className="cap">끝나기 20분 전에 또 알려드릴게요</div>
        <div className="box mt24 col gap8" style={{ fontSize: 14 }}>
          <b>{s.spot.name}</b>
          <div className="between"><span className="muted">나가는 시간</span><b>{s.end}</b></div>
          <div className="between"><span className="muted">추가 결제</span><b>{won(s.extraPaid)}</b></div>
        </div>
      </div>
      <div className="bottom plain">
        <button className="btn btn-primary" onClick={() => router.push(`/tickets/${sid}`)}>확인</button>
      </div>
    </div>
  );
}
