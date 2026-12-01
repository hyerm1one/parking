'use client';

// 공간 미리보기 공통 블록: 내 차 판정 → 사진 3장 → 리허설 → 공간 정보
import Link from 'next/link';
import { Photo } from './ui';
import { VEHICLE } from '@/lib/demo';
import type { SpotDTO } from '@/lib/types';

export function FitBanner({ spot }: { spot: SpotDTO }) {
  const title =
    spot.carFit === 'no' ? `내 차(${VEHICLE.model}) 주차 불가` : `내 차(${VEHICLE.model}) 주차 가능`;
  return (
    <div style={{ background: 'var(--ink)', color: '#fff', borderRadius: 12, padding: '12px 14px' }}>
      <div style={{ fontWeight: 700 }}>{title}</div>
      <div style={{ fontSize: 12, opacity: 0.8, marginTop: 2 }}>{spot.fitNote}</div>
    </div>
  );
}

export function Photos({ spot }: { spot: SpotDTO }) {
  return (
    <div className="mt16">
      <Photo label="입구 · 길에서 본 모습" h={150} date={spot.photoDate} />
      <div className="row mt8" style={{ gap: 6 }}>
        <Photo label="입구" h={62} style={{ flex: 1, width: 'auto' }} />
        <Photo label="진입로" h={62} style={{ flex: 1, width: 'auto' }} />
        <Photo label="주차면" h={62} style={{ flex: 1, width: 'auto' }} />
      </div>
      <div className="cap mt8 faint">촬영일 {spot.photoDate}</div>
    </div>
  );
}

export function RehearsalLink({ spotId }: { spotId: string }) {
  return (
    <Link href={`/rehearsal/${spotId}`} className="btn btn-secondary mt12" style={{ fontSize: 15 }}>
      도착 리허설하기 ›
    </Link>
  );
}

export function Specs({ spot }: { spot: SpotDTO }) {
  return (
    <>
      <div className="section-title">공간 정보</div>
      <dl className="kv">
        <dt>층수</dt><dd>{spot.floorLabel}</dd>
        <dt>진입로 폭</dt><dd>{spot.rampWidth}</dd>
        <dt>주차면</dt><dd>{spot.spaceSize}</dd>
        <dt>높이 제한</dt><dd>{spot.heightLimit}</dd>
        <dt>일방통행</dt><dd>{spot.oneWay}</dd>
        <dt>충전기</dt><dd>{spot.charger ?? '없음'}</dd>
        <dt>심야 출차</dt><dd>{spot.nightOut}</dd>
        <dt>건물 규칙</dt><dd>{spot.rule}</dd>
      </dl>
    </>
  );
}
