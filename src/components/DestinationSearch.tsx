'use client';

// A1 목적지 검색 · B2 목적지 설정 공통 화면 (검색 카드 + 자동완성 + 키보드 자리)
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon, Meta, StatusBar } from './ui';
import { api } from '@/lib/api';
import type { DestinationDTO } from '@/lib/types';

type Props = {
  title: string;
  showOrigin?: boolean;
  q: string;
  onChange: (q: string) => void;
  onPick: (d: DestinationDTO) => void;
};

export default function DestinationSearch({ title, showOrigin, q, onChange, onPick }: Props) {
  const router = useRouter();
  const [list, setList] = useState<DestinationDTO[]>([]);

  useEffect(() => {
    const t = setTimeout(() => {
      api<DestinationDTO[]>(`/api/destinations?q=${encodeURIComponent(q)}`).then(setList).catch(() => setList([]));
    }, 150);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="screen">
      <StatusBar />
      <div className="pad" style={{ paddingTop: 8 }}>
        <div className="row" style={{ gap: 8 }}>
          <button onClick={() => router.back()} aria-label="뒤로">
            <Icon name="back" />
          </button>
          <p className="h3 grow">{title}</p>
        </div>
        <div className="mt16" style={{ border: '1.5px solid var(--blue300)', borderRadius: 8 }}>
          {showOrigin && (
            <>
              <div className="row" style={{ gap: 12, padding: '10px 14px' }}>
                <span className="b14" style={{ color: 'var(--g6)' }}>출발</span>
                <span className="b16 grow">현재 위치</span>
              </div>
              <div className="divider" />
            </>
          )}
          <div className="row" style={{ gap: 8, padding: '10px 14px' }}>
            <span className="b14" style={{ color: 'var(--g6)' }}>도착</span>
            <input
              autoFocus
              value={q}
              onChange={(e) => onChange(e.target.value)}
              placeholder="목적지를 검색하세요"
              className="t16 grow"
              style={{ border: 0, background: 'transparent', outline: 'none', padding: 0, minWidth: 0 }}
            />
            {q && (
              <button onClick={() => onChange('')} aria-label="지우기">
                <Icon name="close" size={20} />
              </button>
            )}
            <span style={{ width: 30, height: 30, borderRadius: 15, background: 'var(--blue500)', display: 'grid', placeItems: 'center', flex: 'none' }}>
              <Icon name="mic-sm" size={16} />
            </span>
          </div>
        </div>
        <div className="divider" style={{ marginTop: 12 }} />
      </div>
      <div className="scroll pad" style={{ paddingTop: 4 }}>
        {list.map((d) => (
          <button key={d.id} className="item" onClick={() => onPick(d)}>
            <div className="grow col gap2">
              <span className="t16">{d.name}</span>
              <Meta className="cap" style={{ color: 'var(--g9)' }} items={[d.address, `${d.distanceKm}km`]} />
            </div>
            <Icon name="arrow-up-right" />
          </button>
        ))}
        {list.length === 0 && <div className="spinner">검색 결과가 없어요</div>}
      </div>
    </div>
  );
}
