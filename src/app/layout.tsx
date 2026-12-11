import type { Metadata, Viewport } from 'next';
import './globals.css';
import { FlowProvider } from '@/lib/flow';
import PageTracker from '@/components/PageTracker';

export const metadata: Metadata = {
  title: 'P. Share · 신촌 공유주차',
  description: '신촌·이대 앞 빈 주차면을 가보지 않고도 믿고 예약하는 공유 주차 (UT 프로토타입)',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" rel="stylesheet" />
      </head>
      <body>
        <FlowProvider>
          <PageTracker />
          <main className="phone">{children}</main>
        </FlowProvider>
      </body>
    </html>
  );
}
