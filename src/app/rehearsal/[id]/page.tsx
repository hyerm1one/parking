'use client';

// A3-1 도착 리허설 (3장면: 입구 → 진입로 → 주차 공간)
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loading, Photo, StatusBar } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { scenePhotos } from '@/lib/photos';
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

  if (!spot)
    return (
      <div className="screen dark">
        <StatusBar dark />
        <Loading />
      </div>
    );
  const scenes = spot.scenes;
  const photos = scenePhotos(spot.id);
  const sc = scenes[i];
  const last = i === scenes.length - 1;

  return (
    <div className="screen dark">
      <StatusBar dark />
      <div className="progress3">
        {scenes.map((_, k) => (
          <i key={k} className={k <= i ? 'on' : ''} />
        ))}
      </div>
      <div className="between" style={{ padding: '8px 20px 12px' }}>
        <div className="row" style={{ gap: 6 }}>
          <span className="t16" style={{ color: 'var(--orange)' }}>주차장 미리보기</span>
          <span className="dot" style={{ background: '#555' }} />
          <span className="t16">{spot.name}</span>
        </div>
        <button
          onClick={() => router.back()}
          aria-label="닫기"
          style={{ width: 40, height: 40, borderRadius: 20, background: '#fff', display: 'grid', placeItems: 'center' }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
            <path d="M3 3l10 10M13 3L3 13" stroke="#22262c" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div
        style={{ flex: 1, minHeight: 240, position: 'relative' }}
        onClick={(e) => {
          const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
          if (e.clientX - r.left < r.width / 3) setI((x) => Math.max(0, x - 1));
          else setI((x) => Math.min(scenes.length - 1, x + 1));
        }}
      >
        <Photo src={photos[i]} h="100%" style={{ borderRadius: 0, background: '#333' }} label={photos[i] ? undefined : `${sc.title} 사진`} />
      </div>
      <div className="col gap6" style={{ padding: '20px 20px 8px', minHeight: 132 }}>
        <span className="l14" style={{ color: 'var(--assist)' }}>
          {i + 1} / {scenes.length}&nbsp;&nbsp;{sc.title}
        </span>
        <p className="h2">{sc.guide}</p>
        {sc.next && <p className="l14" style={{ color: 'var(--assist)' }}>{sc.next}</p>}
      </div>
      <div className="row" style={{ padding: '12px 20px calc(16px + env(safe-area-inset-bottom))', gap: 10 }}>
        <button
          className="btn btn-pill"
          style={i === 0 ? { background: '#3a3a3a', color: '#8a8a8a', cursor: 'default' } : { background: '#fff', color: '#111' }}
          disabled={i === 0}
          onClick={() => setI(i - 1)}
        >
          이전
        </button>
        <button
          className="btn btn-pill"
          style={{ background: '#fff', color: '#111' }}
          onClick={() => {
            if (last) {
              track('rehearsal_done', { spotId: spot.id });
              router.back();
            } else setI(i + 1);
          }}
        >
          {last ? '완료' : '다음'}
        </button>
      </div>
    </div>
  );
}
