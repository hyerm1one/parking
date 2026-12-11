'use client';

// E-4 연장 완료
import { useParams, useRouter } from 'next/navigation';
import { DoneIcon, Loading, StatusBar } from '@/components/ui';
import { won } from '@/lib/format';
import { findSession, useTickets } from '@/lib/useTickets';

export default function Extended() {
  const { sid } = useParams<{ sid: string }>();
  const router = useRouter();
  const { list } = useTickets();
  const f = findSession(list, sid);
  if (!f)
    return (
      <div className="screen">
        <StatusBar />
        <Loading />
      </div>
    );
  const s = f.session;
  return (
    <div className="screen">
      <StatusBar />
      <div className="scroll pad col gap24" style={{ paddingTop: 64 }}>
        <div className="col gap16" style={{ alignItems: 'center', textAlign: 'center' }}>
          <DoneIcon />
          <div className="col gap6">
            <p className="h1">{s.end}까지 연장했어요</p>
            <p className="l16">종료 20분 전에 다시 알려드릴게요</p>
          </div>
        </div>
        <div className="box col gap12">
          <span className="t16">{s.spot.name}</span>
          <div className="pair">
            <span>출차 시간</span>
            <span>{s.end}</span>
          </div>
          <div className="pair">
            <span>추가 결제</span>
            <span>{won(s.extraPaid)}</span>
          </div>
        </div>
      </div>
      <div className="bottom">
        <button className="btn btn-primary" onClick={() => router.push(`/tickets/${sid}`)}>
          확인
        </button>
      </div>
    </div>
  );
}
