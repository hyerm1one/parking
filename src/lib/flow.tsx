'use client';

// 화면 사이에서 이어지는 예약 진행 상태. 새로고침해도 유지되도록 sessionStorage에 저장한다.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { SessionInput } from './types';
import { DEMO_TODAY } from './demo';

export type ShortState = {
  destId: string | null;
  spotId: string | null;
  date: string;
  durationMin: number | null; // null = 종일/미정
  start: string | null; // null = 지금
  endMode: 'open' | 'fixed';
  filters: string[];
};

export type RecurringState = {
  title: string;
  destId: string;
  method: 'calendar' | 'interval' | 'weekday' | 'pick';
  rule: string; // '2주마다', '매주 금' …
  sessions: SessionInput[];
  allowSubstitute: boolean; // '대체 1회 허용' 필터 (Case B′)
  spotId: string | null;
  substitutes: Record<string, string>; // date → spotId
  skipDates: string[];
  payment: string;
};

export type FlowState = {
  short: ShortState;
  recurring: RecurringState;
  demoNow: string; // 이용 중 화면의 가상 현재 시각
  openSheet: 'extend' | 'end' | null;
  lastViewedSpot: string | null;
};

const initial: FlowState = {
  short: { destId: null, spotId: null, date: DEMO_TODAY, durationMin: null, start: null, endMode: 'open', filters: [] },
  recurring: {
    title: '세브란스 외래',
    destId: 'severance',
    method: 'calendar',
    rule: '',
    sessions: [],
    allowSubstitute: false,
    spotId: null,
    substitutes: {},
    skipDates: [],
    payment: '카카오페이',
  },
  demoNow: '20:20',
  openSheet: null,
  lastViewedSpot: null,
};

type Ctx = {
  ready: boolean;
  state: FlowState;
  participantId: string;
  setParticipantId: (id: string) => void;
  setShort: (p: Partial<ShortState>) => void;
  setRecurring: (p: Partial<RecurringState>) => void;
  set: (p: Partial<FlowState>) => void;
  reset: () => void;
  track: (name: string, props?: Record<string, unknown>) => void;
};

const FlowContext = createContext<Ctx | null>(null);
const KEY = 'parking-flow-v1';
const PID_KEY = 'parking-pid';

function safeGet(storage: 'local' | 'session', key: string) {
  try {
    return (storage === 'local' ? localStorage : sessionStorage).getItem(key);
  } catch {
    return null;
  }
}
function safeSet(storage: 'local' | 'session', key: string, v: string) {
  try {
    (storage === 'local' ? localStorage : sessionStorage).setItem(key, v);
  } catch {
    /* 비공개 모드 등 */
  }
}

export function FlowProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<FlowState>(initial);
  const [ready, setReady] = useState(false);
  const [participantId, setPid] = useState('guest');
  const pidRef = useRef('guest');

  useEffect(() => {
    const raw = safeGet('session', KEY);
    if (raw) {
      try {
        const saved = JSON.parse(raw) as FlowState;
        setState({ ...initial, ...saved, short: { ...initial.short, ...saved.short }, recurring: { ...initial.recurring, ...saved.recurring } });
      } catch {
        /* 무시 */
      }
    }
    let pid = safeGet('local', PID_KEY);
    if (!pid) {
      pid = 'guest-' + Math.random().toString(36).slice(2, 7);
      safeSet('local', PID_KEY, pid);
    }
    pidRef.current = pid;
    setPid(pid);
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) safeSet('session', KEY, JSON.stringify(state));
  }, [state, ready]);

  const track = useCallback((name: string, props?: Record<string, unknown>) => {
    const body = JSON.stringify({ participantId: pidRef.current, name, path: location.pathname, props });
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/events', new Blob([body], { type: 'application/json' }));
        return;
      }
    } catch {
      /* fall through */
    }
    fetch('/api/events', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {});
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      ready,
      state,
      participantId,
      setParticipantId: (id: string) => {
        pidRef.current = id;
        setPid(id);
        safeSet('local', PID_KEY, id);
      },
      setShort: (p) => setState((s) => ({ ...s, short: { ...s.short, ...p } })),
      setRecurring: (p) => setState((s) => ({ ...s, recurring: { ...s.recurring, ...p } })),
      set: (p) => setState((s) => ({ ...s, ...p })),
      reset: () => setState(initial),
      track,
    }),
    [ready, state, participantId, track],
  );

  return <FlowContext.Provider value={value}>{children}</FlowContext.Provider>;
}

export function useFlow() {
  const ctx = useContext(FlowContext);
  if (!ctx) throw new Error('useFlow must be used inside FlowProvider');
  return ctx;
}
