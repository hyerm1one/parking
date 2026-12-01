'use client';

import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import { useFlow } from './flow';
import type { BookingDTO, BookingSessionDTO } from './types';

export function useTickets() {
  const { ready, participantId } = useFlow();
  const [list, setList] = useState<BookingDTO[] | null>(null);
  const load = useCallback(() => {
    if (!ready) return;
    api<BookingDTO[]>(`/api/tickets?pid=${encodeURIComponent(participantId)}`).then(setList);
  }, [ready, participantId]);
  useEffect(load, [load]);
  return { list, reload: load };
}

export function findSession(list: BookingDTO[] | null, sid: string): { booking: BookingDTO; session: BookingSessionDTO } | null {
  for (const b of list ?? []) {
    const s = b.sessions.find((x) => x.id === sid);
    if (s) return { booking: b, session: s };
  }
  return null;
}
