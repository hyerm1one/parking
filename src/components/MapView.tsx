'use client';

// 지도: NEXT_PUBLIC_KAKAO_MAP_KEY가 있으면 카카오맵, 없거나 불러오기에 실패하면 목업 지도.
// 핀 위치는 seed에서 같은 배치(mockX/Y ↔ lat/lng)로 만들어 두어 두 지도가 같은 구성을 보인다.
import { useEffect, useRef, useState } from 'react';

export type PinVariant = 'default' | 'selected' | 'dest' | 'strong' | 'ghost' | 'muted' | 'me';
export type MapPin = { id: string; label: string; x: number; y: number; lat: number; lng: number; variant?: PinVariant };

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
  const pinKey = pins.map((p) => `${p.id}:${p.label}:${p.variant}`).join('|');
  useEffect(() => {
    const kakao = window.kakao;
    const map = mapRef.current;
    if (mode !== 'kakao' || !map || !kakao) return;
    overlaysRef.current.forEach((o) => o.setMap(null));
    const bounds = new kakao.maps.LatLngBounds();
    overlaysRef.current = pins.map((p) => {
      const el = document.createElement('button');
      el.className = `pin kakao-pin ${p.variant ?? 'default'}`;
      el.textContent = p.variant === 'me' ? '' : p.label;
      el.onclick = () => clickRef.current?.(p.id);
      const pos = new kakao.maps.LatLng(p.lat, p.lng);
      bounds.extend(pos);
      const zIndex = p.variant === 'selected' ? 3 : p.variant === 'dest' ? 1 : 2;
      return new kakao.maps.CustomOverlay({ position: pos, content: el, xAnchor: 0.5, yAnchor: 0.5, zIndex, map });
    });
    if (pins.length > 1) map.setBounds(bounds, 40, 40, 40, 40);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinKey, kakaoReady, mode]);

  return (
    <div className={`map ${className ?? ''}`} style={style}>
      {mode === 'kakao' ? (
        <div ref={boxRef} className="map-layer" />
      ) : (
        <div className="map-layer" aria-label="지도">
          <div className="road-h" style={{ top: '18%' }} />
          <div className="road-h" style={{ top: '52%' }} />
          <div className="road-h" style={{ top: '82%' }} />
          <div className="road-v" style={{ left: '30%' }} />
          <div className="road-v" style={{ left: '72%' }} />
          {pins.map((p) => (
            <button
              key={p.id}
              className={`pin ${p.variant ?? 'default'}`}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              onClick={() => onPinClick?.(p.id)}
              aria-label={p.label}
            >
              {p.variant === 'me' ? '' : p.label}
            </button>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}
