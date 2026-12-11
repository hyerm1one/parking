'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Fragment, useEffect, useRef, useState } from 'react';
import { VEHICLE } from '@/lib/demo';
import { won } from '@/lib/format';
import { photosOf } from '@/lib/photos';
import type { SpotDTO } from '@/lib/types';

export function StatusBar({ dark, overlay }: { dark?: boolean; overlay?: boolean }) {
  return (
    <div className={`statusbar${dark ? ' dark' : ''}${overlay ? ' sb-overlay' : ''}`}>
      <span>9:41</span>
      <span className="pill" />
      <span className="icons" />
    </div>
  );
}

/** /public/wf 의 Figma 아이콘 */
export function Icon({ name, size = 24, style, alt = '' }: { name: string; size?: number; style?: React.CSSProperties; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="ic" src={`/wf/${name}.svg`} width={size} height={size} alt={alt} style={style} />;
}

export function Nav({ title, onBack, right, style }: { title?: React.ReactNode; onBack?: () => void; right?: React.ReactNode; style?: React.CSSProperties }) {
  const router = useRouter();
  return (
    <div className="nav" style={style}>
      <button className="back" aria-label="뒤로" onClick={onBack ?? (() => router.back())}>
        <Icon name="back" />
      </button>
      {title && <h1>{title}</h1>}
      {right}
    </div>
  );
}

/** 점(•)으로 구분한 메타 줄 */
export function Meta({ items, className, style }: { items: React.ReactNode[]; className?: string; style?: React.CSSProperties }) {
  const list = items.filter((x) => x !== null && x !== undefined && x !== false && x !== '');
  return (
    <div className={`meta-line ${className ?? ''}`} style={style}>
      {list.map((it, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="dot" />}
          <span>{it}</span>
        </Fragment>
      ))}
    </div>
  );
}

export function Photo({ src, label, h = 160, w, dim, style, children }: { src?: string; label?: React.ReactNode; h?: number | string; w?: number | string; dim?: boolean; style?: React.CSSProperties; children?: React.ReactNode }) {
  return (
    <div className={`photo${dim && src ? ' dim' : ''}`} style={{ height: h, width: w ?? '100%', ...style }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="" loading="lazy" />}
      {label && <span className={src ? 'lbl' : 'ph'}>{label}</span>}
      {children}
    </div>
  );
}

export function Info({ children, icon = 'info', style }: { children: React.ReactNode; icon?: string; style?: React.CSSProperties }) {
  return (
    <div className="info" style={style}>
      <Icon name={icon} size={18} />
      <div className="grow">{children}</div>
    </div>
  );
}

export function Dropdown<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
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
        {value} <Icon name="chevron-down" size={18} style={{ transform: open ? 'rotate(180deg)' : undefined }} />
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
                {o === value && <Icon name="check" size={18} />}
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

/** 내 차 판정 태그 */
export function FitTag({ fit }: { fit: 'ok' | 'tight' | 'no' }) {
  if (fit === 'ok') return <span className="tag blue">내 차 주차 가능</span>;
  if (fit === 'tight') return <span className="tag gray">주차 폭 좁음</span>;
  return <span className="tag gray">내 차 주차 불가</span>;
}
export const FitBadge = FitTag;

export function DoneIcon() {
  return (
    <div className="done-icon">
      <Icon name="check-white" size={39} />
    </div>
  );
}

export function Checkbox({ on }: { on: boolean }) {
  return <span className={`check${on ? ' on' : ''}`}>{on && <Icon name="check-white-sm" size={18} />}</span>;
}

/** 시간당 · 요금 단위 · 일 최대 요금 */
export function PriceBoxes({ hourly, unitMin = 30, dayMax, soft }: { hourly: number; unitMin?: number; dayMax: number; soft?: boolean }) {
  return (
    <div className={`price3${soft ? ' soft' : ''}`}>
      <div>
        <span className="l">시간당</span>
        <span className="v">{won(hourly)}</span>
      </div>
      <div>
        <span className="l">요금 단위</span>
        <span className="v">{unitMin}분</span>
      </div>
      <div>
        <span className="l">일 최대 요금</span>
        <span className="v">{won(dayMax)}</span>
      </div>
    </div>
  );
}

/** 요금 미리 알리기 (회색 박스) */
export function PriceNotice({ hourly, dayMax, unitMin }: { hourly: number; dayMax: number; unitMin?: number }) {
  return (
    <div className="box col gap12">
      <PriceBoxes hourly={hourly} dayMax={dayMax} unitMin={unitMin} />
      <Info>출차 시 실제 이용 요금이 자동 결제돼요</Info>
    </div>
  );
}

/** 필수 사진 3장 + 촬영일 + 리허설 버튼. 사진을 누르면 크게 본다 */
export function SpotPhotos({ spot, heroLabel = '입구', heroH = 170, rehearsalHref }: { spot: SpotDTO; heroLabel?: React.ReactNode; heroH?: number; rehearsalHref?: string }) {
  const p = photosOf(spot.id);
  const date = spot.photoDate.split('.').slice(1).map(Number).join('/');
  const shots: { src?: string; label: string }[] = [
    { src: p.entrance, label: '입구' },
    { src: p.ramp, label: '진입로' },
    { src: p.space, label: '주차 공간 크기' },
  ];
  const [open, setOpen] = useState<number | null>(null);
  const zoom = (i: number) => shots[i].src && setOpen(i);
  return (
    <div className="col gap12">
      <button onClick={() => zoom(0)} aria-label="입구 사진 크게 보기" style={{ display: 'block', width: '100%' }}>
        <Photo src={p.entrance} label={heroLabel} h={heroH} dim />
      </button>
      <div className="row" style={{ gap: 8 }}>
        {shots.map((sh, i) => (
          <button key={sh.label} onClick={() => zoom(i)} aria-label={`${sh.label} 사진 크게 보기`} style={{ flex: 1, minWidth: 0 }}>
            <Photo src={sh.src} label={sh.label} h={56} dim />
          </button>
        ))}
      </div>
      <p className="cap faint" style={{ textAlign: 'right', color: 'var(--g9)' }}>{date} 촬영</p>
      <Link href={rehearsalHref ?? `/rehearsal/${spot.id}`} className="btn btn-secondary">
        <Icon name="slideshow" />
        도착 리허설하기
      </Link>
      {open !== null && <Lightbox shots={shots} index={open} onIndex={setOpen} onClose={() => setOpen(null)} title={spot.name} />}
    </div>
  );
}

/** 전체 화면 사진 보기: 좌우로 넘기기(스와이프·화면 좌/우 탭), 닫기 */
export function Lightbox({ shots, index, onIndex, onClose, title }: { shots: { src?: string; label: string }[]; index: number; onIndex: (i: number) => void; onClose: () => void; title: string }) {
  const startX = useRef<number | null>(null);
  const go = (d: number) => onIndex(Math.min(shots.length - 1, Math.max(0, index + d)));
  const sh = shots[index];
  return (
    <div className="lightbox" role="dialog" aria-modal="true">
      <div className="between" style={{ padding: '16px 20px' }}>
        <span className="t16">
          {sh.label} <span style={{ color: 'var(--assist)', fontWeight: 500 }}>{index + 1} / {shots.length}</span>
        </span>
        <button onClick={onClose} aria-label="닫기" style={{ width: 40, height: 40, borderRadius: 20, background: '#fff', display: 'grid', placeItems: 'center' }}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
            <path d="M3 3l10 10M13 3L3 13" stroke="#22262c" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div
        className="lb-img"
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          else {
            const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
            go(e.clientX - r.left < r.width / 2 ? -1 : 1);
          }
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {sh.src && <img src={sh.src} alt={`${title} ${sh.label}`} draggable={false} />}
      </div>
      <div className="row" style={{ justifyContent: 'center', gap: 8, padding: '16px 0 calc(24px + env(safe-area-inset-bottom))' }}>
        {shots.map((x, i) => (
          <button key={x.label} onClick={() => onIndex(i)} aria-label={x.label} style={{ width: 8, height: 8, borderRadius: 4, background: i === index ? '#fff' : '#555' }} />
        ))}
      </div>
    </div>
  );
}

export function SpotSpecs({ spot }: { spot: SpotDTO }) {
  const rows: [string, string][] = [
    ['층수', spot.floorLabel],
    ['진입로 폭', spot.rampWidth],
    ['주차 공간 크기', spot.spaceSize],
    ['높이 제한', spot.heightLimit],
    ['일방통행', spot.oneWay],
    ['전기차 충전', spot.charger ?? '없음'],
    ['심야 출차', spot.nightOut],
    ['이용 시 유의사항', spot.rule],
  ];
  return (
    <div className="kv-list">
      <p className="t16">공간 정보</p>
      {rows.map(([k, v]) => (
        <div className="kv-row" key={k}>
          <span>{k}</span>
          <span>{v}</span>
        </div>
      ))}
    </div>
  );
}

/** 내 차 맞춤 판정 */
export function CarFit({ spot }: { spot: SpotDTO }) {
  const ok = spot.carFit !== 'no';
  return (
    <div className="box col gap8">
      <div className="row" style={{ gap: 6 }}>
        <p className="t16">
          내 차({VEHICLE.model}) 주차 {ok ? '가능' : '불가'}
        </p>
        {ok && (
          <span style={{ background: 'var(--blue100)', borderRadius: 4, padding: 2, display: 'grid' }}>
            <Icon name="check-blue" size={20} />
          </span>
        )}
      </div>
      <Meta className="l14" items={[`진입로 ${spot.rampWidth}`, `내 차 폭 ${VEHICLE.width}`]} />
    </div>
  );
}

export const SORTS = ['목적지와 가까운 순', '요금 낮은 순', '진입이 쉬운 순'] as const;
export type SortKey = (typeof SORTS)[number];

export function sortSpots<T extends { walkMin: number; carFit: string; rampWidth: string }>(list: T[], sort: SortKey, price: (s: T) => number) {
  const fitRank = (f: string) => (f === 'ok' ? 0 : f === 'tight' ? 1 : 2);
  return [...list].sort((a, b) => {
    if (sort === '요금 낮은 순') return price(a) - price(b) || a.walkMin - b.walkMin;
    if (sort === '진입이 쉬운 순') return fitRank(a.carFit) - fitRank(b.carFit) || parseFloat(b.rampWidth) - parseFloat(a.rampWidth);
    return a.walkMin - b.walkMin;
  });
}

export function WalkBadge({ min }: { min: number }) {
  return (
    <span className="row" style={{ gap: 4, background: 'var(--soft)', borderRadius: 8, padding: '4px 8px', flex: 'none' }}>
      <Icon name="walk" size={18} />
      <span className="b14">도보 {min}분</span>
    </span>
  );
}

/** 완료 화면 큰 사진 카드 */
export function HeroCard({ spotId, name, sub, h = 300 }: { spotId: string; name: string; sub: string; h?: number }) {
  const hero = photosOf(spotId).hero;
  return (
    <div className="card" style={{ overflow: 'hidden', height: h, position: 'relative', display: 'flex', flexDirection: 'column' }}>
      <Photo src={hero} h="auto" style={{ flex: 1, borderRadius: 0 }} label={hero ? undefined : '입구 사진'}>
        <span className="tag white" style={{ position: 'absolute', left: 10, top: 10, zIndex: 1 }}>
          예약 완료
        </span>
      </Photo>
      <div className="col gap2" style={{ padding: '10px 16px', background: '#fff' }}>
        <span className="h3">{name}</span>
        <span className="l14">{sub}</span>
      </div>
    </div>
  );
}

export function TimeBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="box col gap4" style={{ flex: 1, padding: 16 }}>
      <span className="l14">{label}</span>
      <span className="t16">{value}</span>
    </div>
  );
}

export function CalIcon({ id, icon }: { id: string; icon: string }) {
  return <span className={`icon-box${id === 'iphone' ? ' blue' : ''}`}>{icon}</span>;
}
