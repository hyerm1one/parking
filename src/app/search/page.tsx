'use client';

// A1 목적지 검색 (원래 T2-1)
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import DestinationSearch from '@/components/DestinationSearch';
import { useFlow } from '@/lib/flow';

export default function SearchPage() {
  const router = useRouter();
  const { setShort, track } = useFlow();
  const [q, setQ] = useState('');

  return (
    <DestinationSearch
      title="어디로 가세요?"
      showOrigin
      q={q}
      onChange={setQ}
      onPick={(d) => {
        setShort({ destId: d.id, spotId: null });
        track('select_destination', { destId: d.id, q });
        router.push('/short/results');
      }}
    />
  );
}
