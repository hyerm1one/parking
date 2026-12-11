'use client';

// A3 공간 미리보기 (원래 T2-3)
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CarFit, Loading, Nav, PriceNotice, SpotPhotos, SpotSpecs, StatusBar, WalkBadge } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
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

  if (!spot)
    return (
      <div className="screen">
        <StatusBar />
        <Loading />
      </div>
    );

  return (
    <div className="screen">
      <StatusBar />
      <Nav title={spot.name} right={<WalkBadge min={spot.walkMin} />} />
      <div className="scroll pad col gap24" style={{ paddingTop: 16, paddingBottom: 24 }}>
        <SpotPhotos spot={spot} />
        <PriceNotice hourly={spot.shortHourly} dayMax={spot.dayMax} unitMin={spot.unitMin} />
        <SpotSpecs spot={spot} />
        <CarFit spot={spot} />
      </div>
      <div className="bottom">
        <button
          className="btn btn-primary"
          onClick={() => {
            track('choose_spot_short', { spotId: spot.id });
            setShort({ spotId: spot.id });
            router.push('/short/reserve');
          }}
        >
          이 자리 예약하기
        </button>
      </div>
    </div>
  );
}
