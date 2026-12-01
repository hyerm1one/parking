'use client';

// T2-3 공간 미리보기 카드 (단기)
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FitBanner, Photos, RehearsalLink, Specs } from '@/components/SpotInfo';
import { Loading, Nav, StatusBar } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { won } from '@/lib/format';
import type { NearSpot } from '@/lib/types';

export default function SpotPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { ready, state, setShort, track } = useFlow();
  const [spot, setSpot] = useState<NearSpot | null>(null);

  useEffect(() => {
    if (!ready) return;
    api<NearSpot>(`/api/spots/${id}?dest=${state.short.destId ?? ''}`).then(setSpot);
  }, [ready, id, state.short.destId]);

  if (!spot) return (<div className="screen"><StatusBar /><Loading /></div>);

  return (
    <div className="screen">
      <StatusBar />
      <Nav title={spot.name} meta={`도보 ${spot.walkMin}분 · 시간당 ${won(spot.shortHourly)}`} />
      <div className="scroll pad" style={{ paddingBottom: 24 }}>
        <FitBanner spot={spot} />
        <Photos spot={spot} />
        <RehearsalLink spotId={spot.id} />
        <Specs spot={spot} />
      </div>
      <div className="bottom">
        <button
          className="btn btn-primary"
          onClick={() => {
            track('choose_spot_short', { spotId: spot.id });
            setShort({ spotId: spot.id });
            router.push('/short/time');
          }}
        >
          이 자리 예약하기
        </button>
      </div>
    </div>
  );
}
