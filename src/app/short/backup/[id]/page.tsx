'use client';

// A5-1 예비 주차 공간 확보 (원래 S10-1)
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { chargerTag } from '@/components/ResultsShell';
import { Checkbox, FitTag, Icon, Info, Loading, Meta, Nav, Photo, StatusBar } from '@/components/ui';
import { api } from '@/lib/api';
import { useFlow } from '@/lib/flow';
import { fromMin, toMin, won } from '@/lib/format';
import { photosOf } from '@/lib/photos';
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

  if (!b || !near)
    return (
      <div className="screen grouped">
        <StatusBar />
        <Loading />
      </div>
    );
  const s = b.sessions[0];
  // 내 차가 들어가는 근처 자리 3곳 (도보 가까운 순)
  const cands = near
    .filter((n) => n.id !== s.spot.id && n.carFit !== 'no')
    .sort((a, c) => a.walkMin - c.walkMin)
    .slice(0, 3);

  const toggle = (sid: string) => setPicked((p) => (p.includes(sid) ? p.filter((x) => x !== sid) : p.length >= 2 ? p : [...p, sid]));

  const save = async (ids: string[]) => {
    setSaving(true);
    await api(`/api/bookings/${id}/backups`, { body: { spotIds: ids } });
    track('backup_saved', { count: ids.length });
    router.replace(`/short/done/${id}`);
  };

  return (
    <div className="screen grouped">
      <StatusBar />
      <Nav />
      <div className="scroll pad col gap24" style={{ paddingTop: 8, paddingBottom: 24 }}>
        <div className="col gap6">
          <p className="h1">예비 주차 공간 확보</p>
          <p className="l16">예약한 공간에 못 들어가면 바로 옮길 곳을 잡아둬요</p>
        </div>

        <div className="card row" style={{ padding: 12, gap: 12 }}>
          <Photo src={photosOf(s.spot.id).thumb} h={48} w={48} />
          <div className="col gap2 grow">
            <span className="cap">예약한 공간</span>
            <Meta className="t14" items={[s.spot.name, `도보 ${s.walkMin}분`]} />
          </div>
        </div>

        <div className="col gap12">
          <Meta className="t16" items={[`후보 ${cands.length}곳`, '최대 2곳 선택']} />
          {cands.map((c) => {
            const on = picked.includes(c.id);
            const diff = c.shortHourly - s.spot.shortHourly;
            return (
              <button key={c.id} className={`card row${on ? ' selected' : ''}`} style={{ padding: 12, gap: 12, textAlign: 'left' }} onClick={() => toggle(c.id)}>
                <Checkbox on={on} />
                <Photo src={photosOf(c.id).thumb} h={64} w={64} />
                <div className="col gap4 grow">
                  <div className="row" style={{ gap: 6 }}>
                    <span className="t16 grow">도보 {c.walkMin}분</span>
                    <span className="cap" style={{ color: diff > 0 ? 'var(--orange)' : 'var(--g9)' }}>
                      {diff > 0 ? `30분당 +${won(diff / 2)}` : '차액 없음'}
                    </span>
                  </div>
                  <div className="row" style={{ gap: 4 }}>
                    <Icon name="location-on" size={16} />
                    <span className="b14">{c.name}</span>
                  </div>
                  <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                    <FitTag fit={c.carFit} />
                    {chargerTag(c.charger) && <span className="tag blue">{chargerTag(c.charger)}</span>}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="card col gap12" style={{ padding: 16 }}>
          <div className="pair">
            <span>확보 시간</span>
            <span>
              {s.entry} ~ {fromMin(toMin(s.entry) + 60)}
            </span>
          </div>
          <div className="pair">
            <span>확보 비용</span>
            <span>0원</span>
          </div>
          <Info>이용하지 않으면 무료로 자동 해제돼요</Info>
        </div>
      </div>
      <div className="bottom col gap12" style={{ background: 'var(--grouped)', alignItems: 'center' }}>
        <button className="btn btn-primary" disabled={saving || picked.length === 0} onClick={() => save(picked)}>
          {picked.length ? `${picked.length}곳 잡아두기` : '자리를 골라 주세요'}
        </button>
        <button className="link" style={{ color: 'var(--g6)' }} disabled={saving} onClick={() => save([])}>
          건너뛰기
        </button>
      </div>
    </div>
  );
}
