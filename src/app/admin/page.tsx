'use client';

// UT 기록: 참가자별 태스크 소요 시간·완료 여부·이벤트 타임라인
import { useEffect, useMemo, useState } from 'react';

type Ev = { id: string; participantId: string; name: string; path: string; props: Record<string, unknown> | null; createdAt: string };

export default function AdminPage() {
  const [key, setKey] = useState('');
  const [events, setEvents] = useState<Ev[] | null>(null);
  const [err, setErr] = useState('');
  const [pid, setPid] = useState<string>('');

  const load = async (k = key) => {
    setErr('');
    const res = await fetch('/api/admin/events', { headers: { 'x-admin-key': k }, cache: 'no-store' });
    if (res.status === 401) {
      setErr('비밀번호가 필요해요');
      return;
    }
    setEvents(await res.json());
    try { sessionStorage.setItem('admin-key', k); } catch { /* ignore */ }
  };
  useEffect(() => {
    let k = '';
    try { k = sessionStorage.getItem('admin-key') ?? ''; } catch { /* ignore */ }
    setKey(k);
    load(k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const byPid = useMemo(() => {
    const m = new Map<string, Ev[]>();
    for (const e of events ?? []) {
      if (!m.has(e.participantId)) m.set(e.participantId, []);
      m.get(e.participantId)!.push(e);
    }
    return m;
  }, [events]);

  const summary = [...byPid.entries()].map(([p, evs]) => {
    const tasks: { task: string; start: string; doneAt?: string; sec?: number; views: number }[] = [];
    let cur: (typeof tasks)[number] | null = null;
    for (const e of evs) {
      if (e.name === 'task_start') {
        cur = { task: String(e.props?.task ?? ''), start: e.createdAt, views: 0 };
        tasks.push(cur);
      } else if (cur && e.name === 'page_view') cur.views++;
      else if (cur && !cur.doneAt && ['booking_completed', 'extend_done', 'early_end_done'].includes(e.name)) {
        cur.doneAt = e.createdAt;
        cur.sec = Math.round((+new Date(e.createdAt) - +new Date(cur.start)) / 1000);
      }
    }
    return { pid: p, tasks, count: evs.length };
  });

  const download = () => {
    const rows = [['participant', 'time', 'event', 'path', 'props'], ...(events ?? []).map((e) => [e.participantId, e.createdAt, e.name, e.path, JSON.stringify(e.props ?? {})])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ut-events.csv';
    a.click();
  };

  return (
    <div className="screen">
      <div className="scroll pad" style={{ paddingTop: 20, paddingBottom: 40 }}>
        <div className="h1">UT 기록</div>
        {err && (
          <div className="row mt12">
            <input value={key} onChange={(e) => setKey(e.target.value)} placeholder="ADMIN_KEY" type="password" style={{ flex: 1, height: 40, border: '1px solid var(--bd)', borderRadius: 8, padding: '0 10px' }} />
            <button className="btn btn-primary btn-sm" onClick={() => load()}>열기</button>
          </div>
        )}
        {events && (
          <>
            <div className="row mt8">
              <button className="btn btn-outline btn-sm" onClick={() => load()}>새로고침</button>
              <button className="btn btn-outline btn-sm" onClick={download}>CSV 내려받기</button>
            </div>
            <table className="table mt16">
              <thead><tr><th>참가자</th><th>태스크</th><th>완료</th><th>소요</th><th>화면 수</th></tr></thead>
              <tbody>
                {summary.flatMap((s) =>
                  (s.tasks.length ? s.tasks : [{ task: '-', start: '', views: 0 } as { task: string; start: string; doneAt?: string; sec?: number; views: number }]).map((t, i) => (
                    <tr key={s.pid + i} onClick={() => setPid(s.pid)} style={{ cursor: 'pointer' }}>
                      <td><b>{s.pid}</b></td>
                      <td>{t.task}</td>
                      <td>{t.doneAt ? '✓' : '—'}</td>
                      <td>{t.sec != null ? `${Math.floor(t.sec / 60)}분 ${t.sec % 60}초` : ''}</td>
                      <td>{t.views || ''}</td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
            {pid && (
              <>
                <div className="section-title">{pid} 타임라인</div>
                <div className="col gap4" style={{ fontSize: 12 }}>
                  {(byPid.get(pid) ?? []).map((e) => (
                    <div key={e.id} className="row" style={{ alignItems: 'flex-start' }}>
                      <span className="faint" style={{ width: 64, flex: 'none' }}>{new Date(e.createdAt).toLocaleTimeString('ko-KR', { hour12: false })}</span>
                      <b style={{ width: 130, flex: 'none' }}>{e.name}</b>
                      <span className="muted grow" style={{ wordBreak: 'break-all' }}>{e.path} {e.props ? JSON.stringify(e.props) : ''}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
