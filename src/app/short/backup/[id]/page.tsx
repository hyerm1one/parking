'use client';

// S10-1 백업 자리 고르기
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FitBadge, Loading, Nav, Photo, StatusBar } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { fromMin, toMin, won } from '@/lib/format';
import type { BookingDTO, NearSpot } from '@/lib/types';

export default function BackupPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { track } = useFlow();
  const [b, setB] = useState<BookingDTO | null>(null);
  const [near, setNear] = useState<NearSpot[] | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<BookingDTO>(`/api/bookings/${id}`).then((x) => {
      setB(x);
      setPicked(x.backups?.map((y) => y.spotId) ?? []);
      if (x.destinationId) api<NearSpot[]>(`/api/destinations/${x.destinationId}/spots`).then(setNear);
    });
  }, [id]);

  if (!b || !near) return (<div className="screen"><StatusBar /><Loading /></div>);
  const s = b.sessions[0];
  const mine = near.find((n) => n.id === s.spot.id);
  const baseArrive = toMin(s.entry);
  // 원래 자리 대비 추가로 걸리는 시간(운전 + 도보 차이)
  const cands = near
    .filter((n) => n.id !== s.spot.id)
    .map((n) => ({
      ...n,
      extra: Math.max(2, Math.abs(n.driveMin - (mine?.driveMin ?? 18)) + Math.abs(n.walkMin - (mine?.walkMin ?? 2))),
    }))
    .sort((a, c) => a.extra - c.extra)
    .slice(0, 3);

  const toggle = (sid: string) =>
    setPicked((p) => (p.includes(sid) ? p.filter((x) => x !== sid) : p.length >= 2 ? p : [...p, sid]));

  const save = async (ids: string[]) => {
    setSaving(true);
    await api(`/api/bookings/${id}/backups`, { body: { spotIds: ids } });
    track('backup_saved', { count: ids.length });
    router.replace(`/short/done/${id}`);
  };

  return (
    <div className="screen">
      <StatusBar />
      <Nav />
      <div className="scroll pad" style={{ paddingBottom: 24 }}>
        <div className="h1" style={{ marginTop: 0 }}>자리가 막혀 있으면 바로 옮길 곳</div>
        <div className="cap">도착이 빠른 순, 그 중 자동 방문 등록이 되는 곳이에요</div>

        <div className="box row mt16">
          <Photo label="입구" h={48} w={48} />
          <div className="grow">
            <div className="cap">예약한 자리</div>
            <b style={{ fontSize: 14 }}>{s.spot.name} · {fromMin(baseArrive)} 도착</b>
          </div>
        </div>

        <div className="between mt16"><b>후보 {cands.length}곳 · 최대 2곳 선택</b></div>
        <div className="col gap8 mt8">
          {cands.map((c) => {
            const on = picked.includes(c.id);
            const diff = c.shortHourly - s.spot.shortHourly;
            return (
              <button key={c.id} className={`card row${on ? ' selected' : ''}`} style={{ padding: 12, textAlign: 'left', alignItems: 'flex-start' }} onClick={() => toggle(c.id)}>
                <span className={`check${on ? ' on' : ''}`}>{on ? '✓' : ''}</span>
                <Photo label="입구" h={56} w={56} />
                <div className="grow">
                  <div className="row" style={{ alignItems: 'baseline', gap: 6 }}>
                    <b style={{ fontSize: 18 }}>{fromMin(baseArrive + c.extra)}</b>
                    <span className="cap">도착 · 원래보다 +{c.extra}분</span>
                  </div>
                  <div style={{ fontSize: 13 }}>{c.name} · 도보 {c.walkMin}분</div>
                  <div className="row mt8" style={{ gap: 4, flexWrap: 'wrap' }}>
                    {c.access === 'auto' && <span className="badge soft">자동 방문 등록</span>}
                    <FitBadge fit={c.carFit} />
                    <span className="badge soft">{diff > 0 ? `30분당 +${won(diff / 2)}` : '차액 없음'}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <div className="box mt16 col gap8" style={{ fontSize: 14 }}>
          <div className="between"><span className="muted">잡아두는 시간</span><b>{fromMin(toMin(s.entry) - 30)} ~ {fromMin(toMin(s.entry) + 30)}</b></div>
          <div className="between"><span className="muted">잡아두는 비용</span><b>무료 (베타)</b></div>
        </div>
        <div className="cap mt12" style={{ lineHeight: 1.5 }}>현장에서 ‘자리가 막혀 있어요’를 누르면 길안내와 방문 등록이 백업 자리로 옮겨 가요</div>
      </div>
      <div className="bottom split">
        <button className="btn btn-secondary" style={{ flex: 1, minWidth: 0 }} disabled={saving} onClick={() => save([])}>백업 없이</button>
        <button className="btn btn-primary" style={{ flex: 1.4 }} disabled={saving || picked.length === 0} onClick={() => save(picked)}>
          {picked.length ? `${picked.length}곳 잡아두기` : '자리를 골라 주세요'}
        </button>
      </div>
    </div>
  );
}
