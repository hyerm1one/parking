'use client';

import { useEffect, useState } from 'react';
import { api } from './api';
import { useFlow } from './flow';
import type { DestinationDTO, RecurringSpot } from './types';

/** 현재 정기 일정 기준 자리 검색 결과 */
export function useRecurringSearch() {
  const { ready, state } = useFlow();
  const { destId, sessions } = state.recurring;
  const dates = sessions.map((s) => s.date);
  const key = destId + dates.join(',');
  const [spots, setSpots] = useState<RecurringSpot[] | null>(null);
  const [dest, setDest] = useState<DestinationDTO | null>(null);

  useEffect(() => {
    if (!ready || dates.length === 0) return;
    api<RecurringSpot[]>('/api/recurring/search', { body: { destId, dates } }).then(setSpots);
    api<DestinationDTO>(`/api/destinations/${destId}`).then(setDest);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, key]);

  return { ready, spots, dest, dates, empty: ready && dates.length === 0 };
}
