// UT용 고정 데이터. 여러 번 실행해도 같은 상태가 되도록 upsert만 사용한다.
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const scenes = (entrance, ramp, space) => [
  { title: '입구', guide: entrance, next: '다음: 진입로 — ' + ramp.split('.')[0] },
  { title: '진입로', guide: ramp, next: '다음: 주차 공간 — ' + space.split('.')[0] },
  { title: '주차 공간', guide: space, next: null },
];

const spots = [
  {
    id: 'officetel', name: '하임오피스텔 지하 1층', ground: '지하', floorLabel: '지하 1층',
    shortHourly: 1800, regularHourly: 1500, dayMax: 15000, regularDayMax: 15000,
    carFit: 'ok', fitNote: '폭 여유 적음 · 진입로 폭 2.6m (차 폭 1.89m)',
    rampWidth: '2.6m', spaceSize: '2.3 × 5.0m', heightLimit: '2.1m', oneWay: '들어올 때만 일방통행',
    charger: '완속 1대', nightOut: '가능 (24시간)', rule: '방문 차량 등록 필요', access: 'auto',
    photoDate: '2026.11.20', allowedUntil: '17:30', untilOverride: { '2027-02-26': '18:00' },
    blockedDates: [], blockLastSession: false,
    scenes: [
      { title: '입구', guide: '편의점 옆 회색 셔터가 입구예요. 번호판 인식으로 바로 열려요.', next: '다음: 진입로 — 내리막 경사, 끝에서 오른쪽으로 꺾어요' },
      { title: '진입로', guide: '내리막 경사가 있어요. 진입로 폭 2.6m, 높이 제한 2.1m예요.', next: '다음: 주차 공간 — 내려가서 오른쪽으로 꺾으면 보여요' },
      { title: '주차 공간', guide: '지하 1층, 2.3 × 5.0m 크기예요. 예약한 자리에 바로 대면 돼요.', next: '들어올 때만 일방통행이라 나갈 땐 반대편 출구를 이용해요' },
    ],
  },
  {
    id: 'medivill', name: '메디빌 지하 1층', ground: '지하', floorLabel: '지하 1층',
    shortHourly: 1800, regularHourly: 1500, dayMax: 18000, regularDayMax: 15000,
    carFit: 'ok', fitNote: '진입로 폭 2.6m (차 폭 1.89m)',
    rampWidth: '2.6m', spaceSize: '2.3 × 5.0m', heightLimit: '2.1m', oneWay: '들어올 때만 일방통행',
    charger: '완속 1대', nightOut: '가능 (24시간)', rule: '방문 차량 등록 필요', access: 'auto',
    photoDate: '2026.11.20', allowedUntil: '17:30', untilOverride: { '2027-02-26': '18:00' },
    blockedDates: ['2027-08-27'], blockLastSession: true,
    scenes: scenes(
      '병원 맞은편 지하주차장 입구예요. 번호판 인식으로 바로 열려요.',
      '내리막 경사예요. 진입로 폭 2.6m, 높이 제한 2.1m예요.',
      '지하 1층, 2.3 × 5.0m 크기예요. 예약한 자리에 바로 대면 돼요.',
    ),
  },
  {
    id: 'building-b1', name: '동문빌딩 지하 1층', ground: '지하', floorLabel: '지하 1층',
    shortHourly: 1700, regularHourly: 1500, dayMax: 17000, regularDayMax: 15000,
    carFit: 'tight', fitNote: '폭 여유 적음 · 진입로 폭 2.4m (차 폭 1.89m)',
    rampWidth: '2.4m', spaceSize: '2.3 × 5.0m', heightLimit: '2.1m', oneWay: '없음',
    charger: null, nightOut: '가능 (24시간)', rule: '방문 차량 등록 필요', access: 'auto',
    photoDate: '2026.11.18', allowedUntil: '17:30', untilOverride: { '2027-02-26': '18:00' },
    blockedDates: [], blockLastSession: false,
    scenes: scenes(
      '1층 은행 오른쪽 경사로가 입구예요. 차단기는 자동으로 열려요.',
      '좁은 직선 경사로예요. 천천히 내려가세요.',
      '엘리베이터 앞 B1-03 자리예요.',
    ),
  },
  {
    id: 'building-ground', name: '창천빌딩 지상', ground: '지상', floorLabel: '지상',
    shortHourly: 1600, regularHourly: 1400, dayMax: 16000, regularDayMax: 14000,
    carFit: 'tight', fitNote: '폭 여유 적음 · 주차면 폭 2.2m (차 폭 1.89m)',
    rampWidth: '3.0m', spaceSize: '2.2 × 4.8m', heightLimit: '없음', oneWay: '없음',
    charger: null, nightOut: '22시까지', rule: '경비실에 차 번호 확인', access: 'guard',
    photoDate: '2026.11.15', allowedUntil: '17:30', untilOverride: null,
    blockedDates: [], blockLastSession: false,
    scenes: scenes(
      '건물 뒤편 골목으로 들어오면 바로 보여요.',
      '평지라 진입이 쉬워요. 경비실 앞을 지나요.',
      '건물 벽 쪽 맨 끝 자리예요.',
    ),
  },
  {
    id: 'tower', name: '연희타워 지상', ground: '지상', floorLabel: '지상',
    shortHourly: 1900, regularHourly: 1700, dayMax: 22000, regularDayMax: 20000,
    carFit: 'ok', fitNote: '여유 있음 · 진입로 폭 3.2m (차 폭 1.89m)',
    rampWidth: '3.2m', spaceSize: '2.5 × 5.1m', heightLimit: '없음', oneWay: '없음',
    charger: '급속 1대', nightOut: '가능 (24시간)', rule: '방문 차량 등록 필요', access: 'auto',
    photoDate: '2026.11.22', allowedUntil: '17:30', untilOverride: null,
    blockedDates: ['2026-11-27', '2027-02-26'], blockLastSession: false,
    scenes: scenes(
      '타워 정문 왼쪽 주차 안내판이 입구예요.',
      '평지 진입로예요. 안내선을 따라 직진해요.',
      'T-07 자리예요. 기둥에 번호가 붙어 있어요.',
    ),
  },
  {
    id: 'villa', name: '명물빌라 1층', ground: '지상', floorLabel: '1층 필로티',
    shortHourly: 1500, regularHourly: 1300, dayMax: 15000, regularDayMax: 13000,
    carFit: 'ok', fitNote: '여유 있음 · 주차면 폭 2.5m (차 폭 1.89m)',
    rampWidth: '2.8m', spaceSize: '2.5 × 5.0m', heightLimit: '2.3m', oneWay: '없음',
    charger: null, nightOut: '가능 (24시간)', rule: '방문 차량 등록 필요', access: 'auto',
    photoDate: '2026.11.10', allowedUntil: '17:30', untilOverride: null,
    blockedDates: [], blockLastSession: false,
    scenes: scenes(
      '빨간 벽돌 빌라 1층 필로티가 입구예요.',
      '골목이 좁아요. 맞은편 차를 먼저 보내 주세요.',
      '오른쪽 두 번째 자리예요.',
    ),
  },
  {
    id: 'sangga', name: '신촌상가 지상', ground: '지상', floorLabel: '지상',
    shortHourly: 2000, regularHourly: 1600, dayMax: 18000, regularDayMax: 16000,
    carFit: 'ok', fitNote: '여유 있음 · 진입로 폭 3.0m (차 폭 1.89m)',
    rampWidth: '3.0m', spaceSize: '2.4 × 5.0m', heightLimit: '없음', oneWay: '없음',
    charger: null, nightOut: '23시까지', rule: '방문 차량 등록 필요', access: 'auto',
    photoDate: '2026.11.12', allowedUntil: '17:30', untilOverride: null,
    blockedDates: ['2026-11-27', '2027-02-26', '2027-05-28'], blockLastSession: false,
    scenes: scenes(
      '상가 1층 약국 옆 주차장 입구예요.',
      '평지예요. 들어와서 왼쪽으로 돌아요.',
      '맨 안쪽 S-3 자리예요.',
    ),
  },
  {
    id: 'building-b2', name: '연희빌딩 지하 2층', ground: '지하', floorLabel: '지하 2층',
    shortHourly: 1800, regularHourly: 1500, dayMax: 18000, regularDayMax: 15000,
    carFit: 'tight', fitNote: '폭 여유 적음 · 회전 구간 좁음 (차 폭 1.89m)',
    rampWidth: '2.5m', spaceSize: '2.3 × 5.0m', heightLimit: '2.0m', oneWay: '나선형 일방통행',
    charger: '완속 2대', nightOut: '가능 (24시간)', rule: '방문 차량 등록 필요', access: 'auto',
    photoDate: '2026.11.08', allowedUntil: '17:30', untilOverride: null,
    blockedDates: [], blockLastSession: false,
    scenes: scenes(
      '건물 정면 오른쪽 지하 주차장 입구예요.',
      '나선형 경사로를 두 바퀴 내려가요.',
      'B2-21 자리예요. 충전기 바로 옆이에요.',
    ),
  },
  {
    id: 'bigroad', name: '큰길빌딩 지하 1층', ground: '지하', floorLabel: '지하 1층',
    shortHourly: 1800, regularHourly: 1500, dayMax: 18000, regularDayMax: 15000,
    carFit: 'ok', fitNote: '여유 있음 · 진입로 폭 3.0m (차 폭 1.89m)',
    rampWidth: '3.0m', spaceSize: '2.4 × 5.0m', heightLimit: '2.2m', oneWay: '없음',
    charger: null, nightOut: '가능 (24시간)', rule: '방문 차량 등록 필요', access: 'auto',
    photoDate: '2026.11.19', maxUntil: '23:00', allowedUntil: '17:30', untilOverride: null,
    blockedDates: [], blockLastSession: false,
    scenes: scenes('큰길 쪽 큰길빌딩 지하 입구예요.', '완만한 경사로예요.', 'B1-08 자리예요.'),
  },
];

const destinations = [
  { id: 'severance-lot', name: '세브란스 병원 주차장', address: '서대문구 명물길', distanceKm: 1.5, lat: 37.5618, lng: 126.9402, entranceLabel: '세브란스 병원 입구', recentNote: null, recentOrder: null },
  { id: 'severance', name: '세브란스병원', address: '서대문구 연세로', distanceKm: 1.2, lat: 37.5622, lng: 126.9407, entranceLabel: '세브란스 병원 입구', recentNote: '이번 달 2번 방문했어요', recentOrder: 1 },
  { id: 'cafe', name: '카페 하루 신촌점', address: '서대문구 연세로', distanceKm: 1.2, lat: 37.5583, lng: 126.9368, entranceLabel: '카페 하루 입구', recentNote: '지난주 · 단기 1회', recentOrder: 2 },
  { id: 'cafe2', name: '카페 하루 이대점', address: '서대문구 명물길', distanceKm: 1.5, lat: 37.5571, lng: 126.9378, entranceLabel: '카페 하루 이대점 입구', recentNote: null, recentOrder: null },
  { id: 'carcenter', name: '하루카센터 신촌점', address: '서대문구 신촌로', distanceKm: 1.9, lat: 37.5552, lng: 126.9356, entranceLabel: '하루카센터 입구', recentNote: null, recentOrder: null },
  { id: 'ewha', name: '이화여대 정문', address: '서대문구 이화여대길 52', distanceKm: 2.1, lat: 37.5612, lng: 126.9468, entranceLabel: '이화여대 정문', recentNote: '2주 전 · 단기 1회', recentOrder: 3 },
];

// [spotId, walkMin, driveMin, mockX, mockY]  (mockX/Y: 목업 지도 위 위치 %)
const layout = {
  severance: [
    ['medivill', 2, 18, 69, 25], ['building-b1', 4, 19, 22, 66], ['villa', 6, 20, 22, 18],
    ['tower', 5, 21, 70, 66], ['sangga', 7, 22, 88, 44],
  ],
  'severance-lot': [
    ['medivill', 2, 18, 69, 25], ['building-b1', 4, 19, 22, 66], ['villa', 6, 20, 22, 18],
    ['tower', 5, 21, 70, 66], ['sangga', 7, 22, 88, 44],
  ],
  cafe: [
    ['officetel', 2, 18, 60, 25], ['building-ground', 4, 18, 22, 64], ['villa', 5, 22, 66, 70],
    ['tower', 6, 21, 22, 18], ['sangga', 3, 25, 86, 46], ['building-b2', 2, 31, 40, 86],
  ],
  cafe2: [
    ['officetel', 3, 18, 60, 28], ['building-ground', 5, 18, 26, 58], ['sangga', 2, 24, 40, 24], ['villa', 6, 22, 80, 64],
  ],
  carcenter: [
    ['building-ground', 2, 16, 40, 30], ['villa', 4, 18, 70, 62], ['building-b2', 6, 20, 22, 66],
  ],
  ewha: [
    ['villa', 3, 21, 60, 30], ['sangga', 5, 23, 28, 58], ['tower', 7, 24, 78, 66],
  ],
};

async function main() {
  for (const s of spots) {
    const data = { ...s, untilOverride: s.untilOverride ?? undefined };
    await prisma.spot.upsert({ where: { id: s.id }, update: data, create: data });
  }
  for (const d of destinations) {
    await prisma.destination.upsert({ where: { id: d.id }, update: d, create: d });
    // 배치에서 빠진 자리는 지운다 (목적지별 자리 구성이 바뀐 경우)
    await prisma.destinationSpot.deleteMany({ where: { destinationId: d.id, spotId: { notIn: layout[d.id].map((r) => r[0]) } } });
    for (const [spotId, walkMin, driveMin, mockX, mockY] of layout[d.id]) {
      // 목업 지도 위치를 실제 좌표로 환산해 두 지도가 같은 배치를 보이게 한다
      const lat = +(d.lat + (45 - mockY) * 0.00004).toFixed(6);
      const lng = +(d.lng + (mockX - 50) * 0.00005).toFixed(6);
      const row = { walkMin, driveMin, mockX, mockY, lat, lng };
      await prisma.destinationSpot.upsert({
        where: { destinationId_spotId: { destinationId: d.id, spotId } },
        update: row,
        create: { destinationId: d.id, spotId, ...row },
      });
    }
  }
  console.log('seed done');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
