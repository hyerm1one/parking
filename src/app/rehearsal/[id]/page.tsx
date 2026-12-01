'use client';

// S9 도착 리허설 뷰어
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loading, StatusBar } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import type { SpotDTO } from '@/lib/types';

export default function RehearsalPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { track } = useFlow();
  const [spot, setSpot] = useState<SpotDTO | null>(null);
  const [i, setI] = useState(0);

  useEffect(() => {
    api<SpotDTO>(`/api/spots/${id}`).then(setSpot);
  }, [id]);

  if (!spot) return (<div className="screen" style={{ background: '#1c1c1c' }}><StatusBar dark /><Loading /></div>);
  const scenes = spot.scenes;
  const sc = scenes[i];
  const last = i === scenes.length - 1;

  return (
    <div className="screen" style={{ background: '#1c1c1c', color: '#fff' }}>
      <StatusBar dark />
      <div className="row pad" style={{ gap: 4, paddingTop: 8 }}>
        {scenes.map((_, k) => (
          <div key={k} style={{ flex: 1, height: 3, borderRadius: 2, background: k <= i ? '#fff' : 'rgba(255,255,255,.3)' }} />
        ))}
      </div>
      <div className="between pad" style={{ padding: '12px 20px' }}>
        <b style={{ fontSize: 15 }}>도착 리허설 · {spot.name.split(' ')[0]}</b>
        <button onClick={() => router.back()} style={{ color: '#fff', fontSize: 14 }}>닫기</button>
      </div>
      <div
        style={{ flex: 1, background: '#3a3a3a', display: 'grid', placeItems: 'center', color: '#999', fontSize: 13, position: 'relative' }}
        onClick={(e) => {
          const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
          if (e.clientX - r.left < r.width / 3) setI((x) => Math.max(0, x - 1));
          else setI((x) => Math.min(scenes.length - 1, x + 1));
        }}
      >
        사진 {i + 1} · {sc.title} (전체 화면)
      </div>
      <div style={{ padding: '18px 20px 8px' }}>
        <div style={{ fontSize: 13, opacity: 0.7 }}>{i + 1} / {scenes.length} &nbsp;{sc.title}</div>
        <div style={{ fontSize: 18, fontWeight: 700, marginTop: 6, lineHeight: 1.45 }}>{sc.guide}</div>
        {sc.next && <div style={{ fontSize: 13, opacity: 0.6, marginTop: 10 }}>다음: {sc.next}</div>}
      </div>
      <div className="row" style={{ padding: '12px 20px calc(16px + env(safe-area-inset-bottom))', gap: 10 }}>
        <button className="btn" style={{ background: '#333', color: '#fff' }} disabled={i === 0} onClick={() => setI(i - 1)}>이전</button>
        <button
          className="btn"
          style={{ background: '#fff', color: '#111' }}
          onClick={() => {
            if (last) {
              track('rehearsal_done', { spotId: spot.id });
              router.back();
            } else setI(i + 1);
          }}
        >
          {last ? '다 봤어요' : '다음'}
        </button>
      </div>
    </div>
  );
}
