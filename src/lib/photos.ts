// 자리별 사진 (Figma 최종 와이어프레임에서 받은 사진). 없는 자리는 회색 자리표시로 보인다.
export type SpotPhotos = {
  card?: string; // 검색 결과 카드 (가로로 긴 사진)
  thumb?: string; // 작은 정사각 썸네일
  hero?: string; // 완료 화면 큰 사진
  entrance?: string;
  ramp?: string;
  space?: string;
  street?: string; // 리허설 1단계 (길에서 본 입구)
};

const P = (n: string) => `/wf/${n}.jpg`;

const MAP: Record<string, SpotPhotos> = {
  officetel: {
    card: P('photo-heim'),
    thumb: P('thumb-heim'),
    hero: P('heim-entrance'),
    entrance: P('heim-entrance'),
    ramp: P('heim-ramp'),
    space: P('heim-space'),
    street: P('rehearsal-1'),
  },
  medivill: {
    card: P('photo-medivill'),
    thumb: P('photo-medivill'),
    hero: P('hero-medivill'),
    entrance: P('medivill-entrance'),
    ramp: P('medivill-ramp'),
    space: P('medivill-space'),
  },
  tower: {
    card: P('thumb-yeonhuitower'),
    thumb: P('thumb-yeonhuitower'),
    hero: P('hero-yeonhuitower'),
    entrance: P('medivill-entrance'),
    ramp: P('medivill-ramp'),
    space: P('medivill-space'),
  },
  'building-ground': { card: P('photo-changcheon'), thumb: P('photo-changcheon'), hero: P('photo-changcheon'), entrance: P('photo-changcheon') },
  'building-b1': { card: P('photo-dongmun'), thumb: P('photo-dongmun'), hero: P('photo-dongmun'), entrance: P('photo-dongmun') },
  villa: { card: P('photo-myeongmul'), thumb: P('photo-myeongmul'), hero: P('photo-myeongmul'), entrance: P('photo-myeongmul') },
  sangga: { card: P('photo-sangga'), thumb: P('photo-sangga'), hero: P('photo-sangga'), entrance: P('photo-sangga') },
  'building-b2': { card: P('photo-yeonhui'), thumb: P('photo-yeonhui'), hero: P('photo-yeonhui'), entrance: P('photo-yeonhui') },
};

export function photosOf(spotId: string): SpotPhotos {
  return MAP[spotId] ?? {};
}

/** 리허설 3장면 사진: 입구(길) → 진입로 → 주차 공간 */
export function scenePhotos(spotId: string): (string | undefined)[] {
  const p = photosOf(spotId);
  return [p.street ?? p.entrance, p.ramp, p.space];
}
