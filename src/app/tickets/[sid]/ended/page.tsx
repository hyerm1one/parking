'use client';

// R-3 이용 종료 · 환불 안내
import { useParams, useRouter } from 'next/navigation';
import { DoneIcon, Info, Loading, Meta, StatusBar } from '@/components/ui';
import { CARD } from '@/lib/demo';
import { durLabel, fromMin, toMin, won } from '@/lib/format';
import { findSession, useTickets } from '@/lib/useTickets';

export default function Ended() {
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
  const endedAt = s.endedAt ?? '';
  const early = s.end ? toMin(s.end) - toMin(endedAt) : 0;
  return (
    <div className="screen">
      <StatusBar />
      <div className="scroll pad col gap24" style={{ paddingTop: 64 }}>
        <div className="col gap16" style={{ alignItems: 'center', textAlign: 'center' }}>
          <DoneIcon />
          <div className="col gap6">
            <p className="h1">이용을 종료했어요</p>
            {early > 0 && <p className="l16">남은 {durLabel(early)} 요금을 환불해 드려요</p>}
          </div>
        </div>
        <div className="box col gap12">
          <span className="t16">{s.spot.name}</span>
          <div className="pair">
            <span>이용 시간</span>
            <span>
              {s.entry} – {endedAt}
            </span>
          </div>
          <div className="pair">
            <span>실제 이용 요금</span>
            <span>{won(s.actualFee ?? 0)}</span>
          </div>
          <div className="pair">
            <span>환불 수단</span>
            <Meta items={[`카드 ${CARD}`, '3~5영업일']} />
          </div>
          <div className="divider" />
          <div className="pair">
            <span style={{ color: 'var(--ink)', fontWeight: 600 }}>환불 금액</span>
            <span className="blue" style={{ fontSize: 18 }}>{won(s.refund ?? 0)}</span>
          </div>
        </div>
        <div className="card col gap4" style={{ padding: 16 }}>
          <span className="t14">방문 차량 등록이 끝났어요</span>
          <Info>{fromMin(toMin(endedAt) + 10)}까지 출차해 주세요. 넘으면 추가 요금이 생겨요</Info>
        </div>
      </div>
      <div className="bottom">
        <button className="btn btn-primary" onClick={() => router.push('/notify/refund')}>
          확인
        </button>
      </div>
    </div>
  );
}
