'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export function StatusBar({ dark, overlay }: { dark?: boolean; overlay?: boolean }) {
  return (
    <div className={`statusbar${dark ? ' dark' : ''}${overlay ? ' sb-overlay' : ''}`}>
      <span>9:41</span>
      <span className="pill" />
    </div>
  );
}

export function Nav({ title, meta, onBack, right }: { title?: string; meta?: React.ReactNode; onBack?: () => void; right?: React.ReactNode }) {
  const router = useRouter();
  return (
    <div className="nav">
      <button className="back" aria-label="뒤로" onClick={onBack ?? (() => router.back())}>
        ‹
      </button>
      {title && <h1>{title}</h1>}
      {meta && <span className="meta">{meta}</span>}
      {right}
    </div>
  );
}

export function Photo({ label, h = 160, w, date, style }: { label: string; h?: number; w?: number | string; date?: string; style?: React.CSSProperties }) {
  return (
    <div className="photo" style={{ height: h, width: w ?? '100%', ...style }}>
      {date && <span className="date">{date} 촬영</span>}
      {label}
    </div>
  );
}

export function Dropdown<T extends string>({ value, options, onChange }: { value: T; options: T[]; onChange: (v: T) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  return (
    <div className="dropdown" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {value} <span style={{ fontSize: 10 }}>{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <ul>
          {options.map((o) => (
            <li key={o}>
              <button
                className={o === value ? 'on' : ''}
                onClick={() => {
                  onChange(o);
                  setOpen(false);
                }}
              >
                {o}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Loading({ text = '불러오는 중…' }: { text?: string }) {
  return <div className="spinner">{text}</div>;
}

export function Toast({ text, onDone }: { text: string | null; onDone: () => void }) {
  useEffect(() => {
    if (!text) return;
    const t = setTimeout(onDone, 2200);
    return () => clearTimeout(t);
  }, [text, onDone]);
  if (!text) return null;
  return <div className="toast">{text}</div>;
}

export function FitBadge({ fit }: { fit: 'ok' | 'tight' | 'no' }) {
  if (fit === 'ok') return <span className="badge dark">내 차 가능</span>;
  if (fit === 'tight') return <span className="badge soft">폭 여유 적음</span>;
  return <span className="badge orange">내 차 불가</span>;
}

export const SORTS = ['입구까지 가까운 순', '요금 낮은 순', '진입 쉬운 순'] as const;
export type SortKey = (typeof SORTS)[number];

export function sortSpots<T extends { walkMin: number; carFit: string; rampWidth: string }>(list: T[], sort: SortKey, price: (s: T) => number) {
  const fitRank = (f: string) => (f === 'ok' ? 0 : f === 'tight' ? 1 : 2);
  return [...list].sort((a, b) => {
    if (sort === '요금 낮은 순') return price(a) - price(b) || a.walkMin - b.walkMin;
    if (sort === '진입 쉬운 순') return fitRank(a.carFit) - fitRank(b.carFit) || parseFloat(b.rampWidth) - parseFloat(a.rampWidth);
    return a.walkMin - b.walkMin;
  });
}
