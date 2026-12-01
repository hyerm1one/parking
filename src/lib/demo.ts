// UT 시나리오 고정값 (PRD·와이어프레임 기준)
import { addDays } from './format';

export const DEMO_TODAY = '2026-11-27';
export const DEMO_NOW = '13:42';
export const VEHICLE = { model: '아이오닉 5', plate: '12가 3456', width: '1.89m' };
export const CARD = '****1234';

export const CALENDAR_APPS = [
  { id: 'iphone', name: 'iPhone 캘린더', icon: '31', needsLink: false },
  { id: 'google', name: 'Google 캘린더', icon: 'G', needsLink: false },
  { id: 'naver', name: '네이버 캘린더', icon: 'N', needsLink: false },
  { id: 'kakao', name: '카카오 톡캘린더', icon: 'K', needsLink: true },
];

export type CalSchedule = {
  id: string;
  title: string;
  destId: string;
  summary: string;
  start: string;
  dates: string[];
};

const tuesdays = Array.from({ length: 8 }, (_, i) => addDays('2026-12-01', i * 7));

export const CAL_SCHEDULES: CalSchedule[] = [
  {
    id: 'severance',
    title: '세브란스 외래',
    destId: 'severance',
    summary: '진료 10:00 · 약 3개월마다',
    start: '10:00',
    dates: ['2026-11-27', '2027-02-26', '2027-05-28', '2027-08-27'],
  },
  {
    id: 'rehab',
    title: '재활 치료 · 신촌',
    destId: 'severance',
    summary: '매주 화 14:00',
    start: '14:00',
    dates: tuesdays,
  },
];

export const PAYMENTS = {
  easy: ['카카오페이', '네이버페이', '토스페이', '페이코'],
};
