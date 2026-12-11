'use client';

// B1 하단: "4회 선택됨 / 11/27 ~ 8/27 • 약 3개월 간격" + 자리 확인하기
import { Meta } from './ui';
import { md } from '@/lib/format';

export function gapLabel(dates: string[]) {
  if (dates.length < 2) return '';
  const s = [...dates].sort();
  const days = (new Date(s[s.length - 1]).getTime() - new Date(s[0]).getTime()) / 86400000 / (s.length - 1);
  if (days >= 80) return `약 ${Math.round(days / 30)}개월 간격`;
  if (days >= 26) return '약 1개월 간격';
  if (days >= 6) return `약 ${Math.round(days / 7)}주 간격`;
  return `약 ${Math.round(days)}일 간격`;
}

export default function RecurringBar({ dates, label, sub, disabled, onNext }: { dates: string[]; label?: string; sub?: string; disabled?: boolean; onNext: () => void }) {
  const s = [...dates].sort();
  return (
    <div className="bottom split line">
      <div className="col gap2 grow">
        <span className="t16">{label ?? `${s.length}회 선택됨`}</span>
        {s.length ? (
          <Meta className="cap" items={[`${md(s[0])} ~ ${md(s[s.length - 1])}`, sub ?? gapLabel(s)]} />
        ) : (
          <span className="cap">일정을 골라 주세요</span>
        )}
      </div>
      <button className="btn btn-primary" style={{ flex: 'none', width: 150 }} disabled={disabled ?? s.length < 2} onClick={onNext}>
        자리 확인하기
      </button>
    </div>
  );
}
