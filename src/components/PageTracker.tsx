'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useFlow } from '@/lib/flow';

/** 화면 진입을 UT 기록으로 남긴다 */
export default function PageTracker() {
  const pathname = usePathname();
  const { ready, track } = useFlow();
  useEffect(() => {
    if (ready) track('page_view');
  }, [pathname, ready, track]);
  return null;
}
