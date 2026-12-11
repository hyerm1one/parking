'use client';

// B2 정기 일정의 목적지 설정
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DestinationSearch from '@/components/DestinationSearch';
import { useFlow } from '@/lib/flow';

export default function RecurringDestination() {
  const router = useRouter();
  const { ready, state, setRecurring, track } = useFlow();
  const [q, setQ] = useState('');
  const title = state.recurring.title || '정기 방문';

  useEffect(() => {
    if (ready && state.recurring.sessions.length === 0) router.replace('/recurring');
  }, [ready, state.recurring.sessions.length, router]);

  useEffect(() => {
    // 캘린더 일정이면 일정 이름에서 장소를 먼저 넣어 둔다 (세브란스 외래 → 세브란스)
    if (ready && state.recurring.method === 'calendar' && /세브란스/.test(title)) setQ('세브란스');
  }, [ready, state.recurring.method, title]);

  return (
    <DestinationSearch
      title={`‘${title}’의 목적지 설정`}
      q={q}
      onChange={setQ}
      onPick={(d) => {
        track('recurring_destination', { destId: d.id });
        setRecurring({ destId: d.id, spotId: null, substitutes: {}, skipDates: [], title: state.recurring.method === 'calendar' ? title : d.name });
        router.push('/recurring/results');
      }}
    />
  );
}
