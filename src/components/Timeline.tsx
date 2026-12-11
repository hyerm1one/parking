import { md, wd } from '@/lib/format';

export type TimelineItem = { date: string; sub: string; tone?: 'ok' | 'warn' | 'sub' | 'muted' };

/** 회차 날짜를 가로 타임라인으로 (많으면 옆으로 넘김) */
export default function Timeline({ items, weekday }: { items: TimelineItem[]; weekday?: boolean }) {
  return (
    <div className="timeline">
      <div className="tl">
        {items.map((it) => (
          <div key={it.date} className={`tl-item ${it.tone ?? 'ok'}`}>
            <span className="d">
              {md(it.date)}
              {weekday && <small>{wd(it.date)}</small>}
            </span>
            <span className="pt" />
            <span className="s">{it.sub}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
