import { md } from '@/lib/format';
import type { Availability } from '@/lib/types';

/** 회차별 가능 여부 (11/27 가능 · 8/27 대체) */
export default function DateChips({ availability, missLabel = '대체', compact, okLabel = '가능' }: { availability: Availability[]; missLabel?: string; compact?: boolean; okLabel?: string }) {
  return (
    <div className="dates">
      {availability.slice(0, compact ? 4 : undefined).map((a) => (
        <div key={a.date} className={`dchip sm${a.ok ? '' : ' warn'}`}>
          <b>{md(a.date)}</b>
          <small>{a.ok ? okLabel : missLabel}</small>
        </div>
      ))}
    </div>
  );
}
