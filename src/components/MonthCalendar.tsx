'use client';

import { useState } from 'react';
import { WEEKDAYS, parseDate, toYmd } from '@/lib/format';

type Props = {
  selected: string[];
  onPick: (date: string) => void;
  minDate: string;
  initialMonth?: string; // YYYY-MM-01
  today?: string;
};

export default function MonthCalendar({ selected, onPick, minDate, initialMonth, today }: Props) {
  const [month, setMonth] = useState(initialMonth ?? minDate.slice(0, 8) + '01');
  const first = parseDate(month);
  const y = first.getUTCFullYear();
  const m = first.getUTCMonth();
  const startDow = first.getUTCDay();
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells: (string | null)[] = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(toYmd(new Date(Date.UTC(y, m, d))));
  while (cells.length % 7) cells.push(null);
  const move = (n: number) => setMonth(toYmd(new Date(Date.UTC(y, m + n, 1))));
  const canPrev = toYmd(new Date(Date.UTC(y, m, 1))) > minDate.slice(0, 8) + '01';

  return (
    <div>
      <div className="between" style={{ padding: '4px 4px 8px' }}>
        <b>{y}년 {m + 1}월</b>
        <div className="row" style={{ gap: 16 }}>
          <button onClick={() => move(-1)} disabled={!canPrev} style={{ opacity: canPrev ? 1 : 0.3 }} aria-label="이전 달">‹</button>
          <button onClick={() => move(1)} aria-label="다음 달">›</button>
        </div>
      </div>
      <div className="cal">
        {WEEKDAYS.map((w) => (
          <div key={w} className="dow">{w}</div>
        ))}
        {cells.map((c, i) =>
          c ? (
            <button
              key={c}
              disabled={c < minDate}
              className={`${selected.includes(c) ? 'on' : ''} ${c === today ? 'today' : ''}`}
              onClick={() => onPick(c)}
            >
              {Number(c.slice(8))}
            </button>
          ) : (
            <span key={'e' + i} />
          ),
        )}
      </div>
    </div>
  );
}
