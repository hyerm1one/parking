'use client';

// 지도: NEXT_PUBLIC_KAKAO_MAP_KEY가 있으면 카카오맵, 없거나 불러오기에 실패하면 목업 지도.
// 핀 위치는 seed에서 같은 배치(mockX/Y ↔ lat/lng)로 만들어 두어 두 지도가 같은 구성을 보인다.
import { useEffect, useRef, useState } from 'react';

export type PinVariant = 'default' | 'selected' | 'dest' | 'me';
/** price: '1,800원', walk: '도보 2분', tag: '정기 가능', label: 목적지 이름 */
export type MapPin = { id: string; label?: string; price?: string; walk?: string; tag?: string; x: number; y: number; lat: number; lng: number; variant?: PinVariant };

/** Figma WF/Map Pin · AM/PlacePin · AM/UserLocation 을 같은 마크업으로 그린다 (목업·카카오 공통) */
function pinHTML(p: MapPin) {
  const v = p.variant ?? 'default';
  if (v === 'me') return '<img src="/wf/user-location.svg" width="86" height="86" alt="" />';
  if (v === 'dest')
    return `<img src="/wf/balloon.svg" width="52" height="61" alt="" style="margin:-2px -4px -5px" /><span class="label">${p.label ?? ''}</span>`;
  const tail = `<img class="tail" src="/wf/${v === 'selected' ? 'pin-tail-sel' : 'pin-tail'}.svg" alt="" />`;
  if (v === 'selected') return `<span class="bubble"><span>${p.walk ?? ''}</span><b>${p.price ?? p.label ?? ''}</b></span>${tail}`;
  const walk = p.walk ? `<i class="dot"></i><span>${p.walk}</span>` : '';
  const tag = p.tag ? `<em class="tag blue" style="font-style:normal;height:auto;padding:2px 6px">${p.tag}</em>` : '';
  return `<span class="bubble"><b>${p.price ?? p.label ?? ''}</b>${walk}${tag}</span>${tail}`;
}

type Props = {
  pins: MapPin[];
  onPinClick?: (id: string) => void;
  style?: React.CSSProperties;
  className?: string;
  children?: React.ReactNode;
};

const KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    kakao?: any;
  }
}

let sdkPromise: Promise<any> | null = null;
function loadKakao(): Promise<any> {
  if (typeof window === 'undefined' || !KEY) return Promise.reject(new Error('no key'));
  if (window.kakao?.maps?.LatLng) return Promise.resolve(window.kakao);
  if (sdkPromise) return sdkPromise;
  sdkPromise = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), 5000);
    const s = document.createElement('script');
    s.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KEY}&autoload=false`;
    s.async = true;
    s.onload = () => {
      try {
        window.kakao.maps.load(() => {
          clearTimeout(timer);
          resolve(window.kakao);
        });
      } catch (e) {
        clearTimeout(timer);
        reject(e);
      }
    };
    s.onerror = () => {
      clearTimeout(timer);
      reject(new Error('script error'));
    };
    document.head.appendChild(s);
  }).catch((e) => {
    sdkPromise = null;
    throw e;
  });
  return sdkPromise;
}

export default function MapView({ pins, onPinClick, style, className, children }: Props) {
  const [mode, setMode] = useState<'mock' | 'kakao'>(KEY ? 'kakao' : 'mock');
  const [kakaoReady, setKakaoReady] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const overlaysRef = useRef<any[]>([]);
  const clickRef = useRef(onPinClick);
  clickRef.current = onPinClick;

  // 목업 지도 스와이프 이동(팬)
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ id: number; sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: pan.x, oy: pan.y, moved: false };
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const r = e.currentTarget.getBoundingClientRect();
    const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
    setPan({ x: clamp(d.ox + dx, r.width * 0.8), y: clamp(d.oy + dy, r.height * 0.8) });
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    justDragged.current = d.moved;
    drag.current = null;
  };
  const onClickCapture = (e: React.MouseEvent) => {
    if (justDragged.current) {
      e.stopPropagation();
      e.preventDefault();
      justDragged.current = false;
    }
  };

  // 지도 생성
  useEffect(() => {
    if (mode !== 'kakao') return;
    let cancelled = false;
    loadKakao()
      .then((kakao) => {
        if (cancelled || !boxRef.current) return;
        const center = pins.find((p) => p.variant === 'dest') ?? pins[0];
        mapRef.current = new kakao.maps.Map(boxRef.current, {
          center: new kakao.maps.LatLng(center?.lat ?? 37.5622, center?.lng ?? 126.9407),
          level: 3,
        });
        setKakaoReady((n) => n + 1);
      })
      .catch(() => !cancelled && setMode('mock'));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // 핀 다시 그리기
  const pinKey = pins.map((p) => `${p.id}:${p.label}:${p.price}:${p.walk}:${p.variant}`).join('|');
  useEffect(() => {
    const kakao = window.kakao;
    const map = mapRef.current;
    if (mode !== 'kakao' || !map || !kakao) return;
    overlaysRef.current.forEach((o) => o.setMap(null));
    const bounds = new kakao.maps.LatLngBounds();
    overlaysRef.current = pins.map((p) => {
      const el = document.createElement('button');
      el.className = `mpin kakao-pin ${p.variant ?? 'default'}`;
      el.innerHTML = pinHTML(p);
      el.onclick = () => clickRef.current?.(p.id);
      const pos = new kakao.maps.LatLng(p.lat, p.lng);
      bounds.extend(pos);
      const zIndex = p.variant === 'selected' ? 3 : p.variant === 'dest' ? 1 : 2;
      const yAnchor = p.variant === 'me' ? 0.5 : p.variant === 'dest' ? 0.75 : 1;
      return new kakao.maps.CustomOverlay({ position: pos, content: el, xAnchor: 0.5, yAnchor, zIndex, map });
    });
    if (pins.length > 1) map.setBounds(bounds, 40, 40, 40, 40);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinKey, kakaoReady, mode]);

  return (
    <div className={`map ${className ?? ''}`} style={style}>
      {mode === 'kakao' ? (
        <div ref={boxRef} className="map-layer" />
      ) : (
        <div
          className="map-layer map-pan"
          aria-label="지도 (드래그해서 이동)"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClickCapture={onClickCapture}
        >
          <div className="map-layer" style={{ transform: `translate3d(${pan.x}px, ${pan.y}px, 0)` }}>
            {[-56, -18, 24, 62, 100, 138, 176].map((t, i) => (
              <div key={`h${t}`} className="road-h" style={{ top: `${t}%`, height: i % 3 === 1 ? 10 : i % 3 === 2 ? 14 : 8 }} />
            ))}
            {[-70, -20, 30, 72, 118, 168].map((l, i) => (
              <div key={`v${l}`} className="road-v" style={{ left: `${l}%`, width: i % 2 ? 10 : 14 }} />
            ))}
            {pins.map((p) => (
              <button
                key={p.id}
                className={`mpin ${p.variant ?? 'default'}`}
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                onClick={() => onPinClick?.(p.id)}
                aria-label={[p.label, p.price, p.walk].filter(Boolean).join(' ')}
                dangerouslySetInnerHTML={{ __html: pinHTML(p) }}
              />
            ))}
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
