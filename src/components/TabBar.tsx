'use client';

// WF/BNB: 홈 · 정기권 · 예약 내역 · 전체
import Link from 'next/link';
import { Icon } from './ui';

export type TabKey = 'home' | 'recurring' | 'tickets' | 'all';

export default function TabBar({ active }: { active: TabKey }) {
  const tabs: [TabKey, string, string, string, string][] = [
    ['home', '/', '홈', 'home', 'home-off'],
    ['recurring', '/recurring', '정기권', 'tab-recurring-on', 'tab-recurring'],
    ['tickets', '/tickets', '예약 내역', 'ticket-on', 'ticket'],
    ['all', '/ut', '전체', 'menu', 'menu'],
  ];
  return (
    <nav className="tabbar" style={{ position: 'relative', zIndex: 6 }}>
      {tabs.map(([k, href, label, on, off]) => (
        <Link key={k} href={href} className={active === k ? 'on' : ''}>
          <Icon name={active === k ? on : off} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
