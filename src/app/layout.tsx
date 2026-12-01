import type { Metadata, Viewport } from 'next';
import './globals.css';
import { FlowProvider } from '@/lib/flow';
import PageTracker from '@/components/PageTracker';

export const metadata: Metadata = {
  title: '신촌 공유주차',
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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet" />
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
