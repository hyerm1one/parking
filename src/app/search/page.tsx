'use client';

// T2-1 목적지 검색
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { StatusBar } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { VEHICLE } from '@/lib/demo';
import type { DestinationDTO } from '@/lib/types';

const FILTERS = ['충전기', '지상만', '밤늦게 출차'];

export default function SearchPage() {
  const router = useRouter();
  const { state, setShort, track } = useFlow();
  const [q, setQ] = useState('');
  const [list, setList] = useState<DestinationDTO[]>([]);
  const filters = state.short.filters;

  useEffect(() => {
    const t = setTimeout(() => {
      api<DestinationDTO[]>(`/api/destinations?q=${encodeURIComponent(q)}`).then(setList).catch(() => setList([]));
    }, 150);
    return () => clearTimeout(t);
  }, [q]);

  const toggle = (f: string) => setShort({ filters: filters.includes(f) ? filters.filter((x) => x !== f) : [...filters, f] });

  return (
    <div className="screen">
      <StatusBar />
      <div className="pad" style={{ paddingTop: 12 }}>
        <div className="row">
          <button className="back" style={{ fontSize: 24 }} onClick={() => router.back()} aria-label="뒤로">‹</button>
          <div className="h2" style={{ fontSize: 21 }}>어디로 가세요?</div>
        </div>
        <div className="box mt12" style={{ padding: '10px 14px' }}>
          <div className="row" style={{ fontSize: 14 }}>
            <span className="muted" style={{ width: 36 }}>출발</span>
            <b>현재 위치</b>
          </div>
          <div className="divider" style={{ margin: '10px 0' }} />
          <div className="row" style={{ fontSize: 14 }}>
            <span className="muted" style={{ width: 36 }}>도착</span>
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="목적지를 검색하세요 (예: 신촌)"
              style={{ border: 0, background: 'transparent', outline: 'none', flex: 1, fontWeight: 700, fontSize: 15 }}
            />
            {q && <button onClick={() => setQ('')} aria-label="지우기">×</button>}
          </div>
        </div>
        <div className="chips nowrap mt12">
          <span className="chip on">{VEHICLE.model}</span>
          {FILTERS.map((f) => (
            <button key={f} className={`chip${filters.includes(f) ? ' on' : ''}`} onClick={() => toggle(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="scroll pad mt8">
        {list.map((d) => (
          <button
            key={d.id}
            className="item"
            style={{ width: '100%', textAlign: 'left', borderBottom: '1px solid var(--soft)' }}
            onClick={() => {
              setShort({ destId: d.id, spotId: null });
              track('select_destination', { destId: d.id, q });
              router.push('/short/results');
            }}
          >
            <span className="icon-box">⌖</span>
            <div className="grow">
              <div style={{ fontWeight: 700 }}>{d.name}</div>
              <div className="cap">{d.address} · {d.distanceKm}km</div>
            </div>
            <span className="faint">↗</span>
          </button>
        ))}
        {list.length === 0 && <div className="spinner">검색 결과가 없어요</div>}
      </div>
    </div>
  );
}
