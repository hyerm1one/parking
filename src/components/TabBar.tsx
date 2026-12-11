'use client';

import Link from 'next/link';
import { Icon } from './ui';

// WF/BNB: 홈 · 예약 내역 · 전체
export default function TabBar({ active }: { active: 'home' | 'tickets' | 'all' }) {
  return (
    <nav className="tabbar" style={{ position: 'relative', zIndex: 6 }}>
      <Link href="/" className={active === 'home' ? 'on' : ''}>
        <Icon name={active === 'home' ? 'home' : 'home-off'} />홈
      </Link>
      <Link href="/tickets" className={active === 'tickets' ? 'on' : ''}>
        <Icon name={active === 'tickets' ? 'ticket-on' : 'ticket'} />예약 내역
      </Link>
      <Link href="/ut" className={active === 'all' ? 'on' : ''}>
        <Icon name="menu" />전체
      </Link>
    </nav>
  );
}
