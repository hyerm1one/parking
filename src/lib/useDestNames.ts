'use client';

import { useEffect, useState } from 'react';
import { api } from './api';
import type { DestinationDTO } from './types';

/** 목적지 id → 이름 (예약 내역 카드용) */
export function useDestNames() {
  const [map, setMap] = useState<Record<string, string>>({});
  useEffect(() => {
    api<DestinationDTO[]>('/api/destinations?q=')
      .then((l) => setMap(Object.fromEntries(l.map((d) => [d.id, d.name]))))
      .catch(() => {});
  }, []);
  return map;
}
