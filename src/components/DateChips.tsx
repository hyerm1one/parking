import { md } from '@/lib/format';
import type { Availability } from '@/lib/types';

/** 회차별 가능 여부 칩 (11/27 가능 · 8/27 대체) */
export default function DateChips({ availability, missLabel = '대체', compact }: { availability: Availability[]; missLabel?: string; compact?: boolean }) {
  return (
    <div className="dates" style={{ gridTemplateColumns: `repeat(${Math.min(availability.length, 4)}, 1fr)` }}>
      {availability.slice(0, compact ? 4 : undefined).map((a) => (
        <div key={a.date} className={`dchip${a.ok ? '' : ' warn'}`}>
          {md(a.date)}
          <small>{a.ok ? '가능' : missLabel}</small>
        </div>
      ))}
    </div>
  );
}
