export const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

export const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
export const fromMin = (m: number) => {
  const v = ((m % 1440) + 1440) % 1440;
  return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
};

const WD = ['일', '월', '화', '수', '목', '금', '토'];
export const parseDate = (d: string) => {
  const [y, mo, da] = d.split('-').map(Number);
  return new Date(Date.UTC(y, mo - 1, da));
};
export const toYmd = (x: Date) =>
  `${x.getUTCFullYear()}-${String(x.getUTCMonth() + 1).padStart(2, '0')}-${String(x.getUTCDate()).padStart(2, '0')}`;
export const md = (d: string) => {
  const x = parseDate(d);
  return `${x.getUTCMonth() + 1}/${x.getUTCDate()}`;
};
export const wd = (d: string) => WD[parseDate(d).getUTCDay()];
export const mdw = (d: string) => `${md(d)} (${wd(d)})`;
export const ymdDots = (d: string) => `${d.replaceAll('-', '.')} (${wd(d)})`;
export const addDays = (d: string, n: number) => {
  const x = parseDate(d);
  x.setUTCDate(x.getUTCDate() + n);
  return toYmd(x);
};
export const addMonths = (d: string, n: number) => {
  const x = parseDate(d);
  const day = x.getUTCDate();
  x.setUTCDate(1);
  x.setUTCMonth(x.getUTCMonth() + n);
  const last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate();
  x.setUTCDate(Math.min(day, last));
  return toYmd(x);
};
export const WEEKDAYS = WD;

export const durLabel = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h && m) return `${h}시간 ${m}분`;
  if (h) return `${h}시간`;
  return `${m}분`;
};
export const ampm = (t: string) => {
  const m = toMin(t);
  const h = Math.floor(m / 60);
  const label = h < 12 ? '오전' : '오후';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${label} ${h12}:${String(m % 60).padStart(2, '0')}`;
};

/** 약속 시각에서 입차 시각 계산: 시작 − (진입 15분 + 도보 시간을 5분 단위로 올림) */
export const entryTime = (start: string, walkMin: number) =>
  fromMin(toMin(start) - (15 + Math.ceil((walkMin + 1) / 5) * 5));

/** 30분 단위 요금 */
export const feeFor = (minutes: number, hourly: number, dayMax?: number) => {
  const units = Math.max(1, Math.ceil(minutes / 30));
  const fee = units * Math.round(hourly / 2);
  return dayMax ? Math.min(fee, dayMax) : fee;
};
