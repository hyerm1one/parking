'use client';

import Link from 'next/link';

export default function TabBar({ active }: { active: 'home' | 'tickets' | 'all' }) {
  return (
    <nav className="tabbar" style={{ position: 'relative', zIndex: 6 }}>
      <Link href="/" className={active === 'home' ? 'on' : ''}>홈</Link>
      <Link href="/tickets" className={active === 'tickets' ? 'on' : ''}>내 이용권</Link>
      <Link href="/ut" className={active === 'all' ? 'on' : ''}>전체</Link>
    </nav>
  );
}
