import { redirect } from 'next/navigation';

// 날짜·시간 선택은 A4 예약 화면으로 합쳐졌다
export default function TimePage() {
  redirect('/short/reserve');
}
