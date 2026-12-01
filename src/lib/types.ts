export type Scene = { title: string; guide: string; next: string | null };

export type SpotDTO = {
  id: string;
  name: string;
  ground: string;
  floorLabel: string;
  shortHourly: number;
  regularHourly: number;
  unitMin: number;
  dayMax: number;
  regularDayMax: number;
  carFit: 'ok' | 'tight' | 'no';
  fitNote: string;
  rampWidth: string;
  spaceSize: string;
  heightLimit: string;
  oneWay: string;
  charger: string | null;
  nightOut: string;
  rule: string;
  access: 'auto' | 'guard';
  photoDate: string;
  maxUntil: string;
  scenes: Scene[];
};

/** 목적지 기준으로 본 자리 */
export type NearSpot = SpotDTO & {
  walkMin: number;
  driveMin: number;
  mockX: number;
  mockY: number;
  lat: number;
  lng: number;
};

export type DestinationDTO = {
  id: string;
  name: string;
  address: string;
  distanceKm: number;
  lat: number;
  lng: number;
  mockX: number;
  mockY: number;
  entranceLabel: string;
  recentNote: string | null;
};

export type Availability = { date: string; ok: boolean; allowedUntil: string };
export type RecurringSpot = NearSpot & { availability: Availability[]; okCount: number };

export type SessionInput = {
  date: string;
  start: string;
  end?: string | null;
  /** 캘린더 약속 시각이면 true → 입차 시각을 앞당김 */
  appointment: boolean;
};

export type BookingSessionDTO = {
  id: string;
  seq: number;
  date: string;
  entry: string;
  end: string | null;
  allowedUntil: string;
  walkMin: number;
  hourly: number;
  dayMax: number;
  isSubstitute: boolean;
  status: string;
  prepaid: number;
  extraPaid: number;
  endedAt: string | null;
  actualFee: number | null;
  refund: number | null;
  spot: SpotDTO;
};

export type BookingDTO = {
  id: string;
  kind: 'SHORT' | 'RECURRING' | 'DEMO_ACTIVE';
  title: string | null;
  destinationId: string | null;
  vehiclePlate: string;
  payment: string | null;
  endMode: string | null;
  backups: { spotId: string; name: string }[] | null;
  createdAt: string;
  sessions: BookingSessionDTO[];
};
