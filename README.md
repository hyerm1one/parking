# 신촌 공유주차 · UT 프로토타입

Figma `mid-fidelity 와이어프레임`의 모든 흐름을 실제로 눌러 볼 수 있게 만든 앱이에요.

- **Frontend / Backend**: Next.js 14 (App Router) + API Routes (Node.js)
- **DB**: PostgreSQL + Prisma
- **지도**: 기본은 목업 지도. `NEXT_PUBLIC_KAKAO_MAP_KEY`를 넣으면 카카오맵으로 바뀌고, 불러오기에 실패하면 목업 지도로 돌아가요.

## 1. Docker로 로컬 테스트

```bash
docker compose up -d --build
```

- 앱: http://localhost:3000
- UT 진행 화면: http://localhost:3000/ut (참가자 ID 입력 → 시나리오 시작)
- UT 기록: http://localhost:3000/admin (태스크별 완료·소요 시간, CSV 내려받기)
- DB: `localhost:5432` (parking / parking)

컨테이너가 뜰 때 마이그레이션과 시드 데이터가 자동으로 들어가요.

```bash
docker compose logs -f web    # 로그 보기
docker compose down           # 끄기
docker compose down -v        # DB까지 지우기
```

카카오맵을 Docker에서 쓰려면 이 폴더에 `.env`를 만들고 키를 넣은 뒤 다시 빌드하세요.

```
NEXT_PUBLIC_KAKAO_MAP_KEY=발급받은_JavaScript_키
```

## 2. Vercel 배포 (UT용)

1. 이 폴더(`parking-app`)를 GitHub 저장소로 올려요.
2. Vercel → **Add New Project** → 저장소 선택 → Root Directory를 `parking-app`으로 지정해요.
3. Vercel 프로젝트의 **Storage** 탭에서 **Neon (Postgres)** 를 만들어 연결해요. `DATABASE_URL` 등이 자동으로 들어가요.
4. **Settings → Environment Variables**에 아래를 추가해요.

| 이름 | 값 |
| --- | --- |
| `DATABASE_URL` | Neon의 pooled 연결 문자열 (자동 입력됨) |
| `DIRECT_URL` | Neon의 unpooled 연결 문자열 (`DATABASE_URL_UNPOOLED` 값을 복사) |
| `NEXT_PUBLIC_KAKAO_MAP_KEY` | (선택) 카카오 JavaScript 키 |
| `ADMIN_KEY` | (권장) `/admin` 비밀번호 |

5. **Deploy**. 빌드 때 `vercel-build` 스크립트가 마이그레이션 → 시드 → 빌드를 순서대로 해요.

### 카카오맵 키 발급

1. https://developers.kakao.com → 내 애플리케이션 → 애플리케이션 추가
2. 앱 키 → **JavaScript 키** 복사
3. 플랫폼 → Web → 사이트 도메인에 `http://localhost:3000`, `https://<프로젝트>.vercel.app` 등록
4. 위 환경 변수에 넣고 다시 배포

> Vercel 미리보기 주소(배포마다 바뀌는 주소)는 카카오에 등록돼 있지 않아 지도가 안 뜰 수 있어요. 이때는 자동으로 목업 지도가 나와요. UT는 고정 주소(`<프로젝트>.vercel.app`)로 진행하세요.

## 3. UT 시나리오 데이터

| 항목 | 값 |
| --- | --- |
| 오늘 (가상) | 2026-11-27 (금) 13:42 |
| 차량 | 아이오닉 5 · 12가 3456 |
| Task 2 목적지 | 신촌 OO카페 |
| Task 1 일정 | 세브란스 외래 11/27 · 2/26 · 5/28 · 8/27 10:00 |
| Case B 재현 | OO오피스텔은 정기 일정의 **마지막 회차가 항상 만석** (어떤 일정이든 대체 자리 흐름이 나옴) |
| 이용 중 데모 | 큰길 OO빌딩 지하 1층 18:15~21:30, 미리 결제 5,850원 |

## 4. 화면 ↔ 와이어프레임

| 경로 | 화면 |
| --- | --- |
| `/` | H-a / H-b 홈 |
| `/search` | T2-1 목적지 검색 |
| `/short/results` | T2-2 검색 결과 |
| `/spots/[id]` | T2-3 공간 미리보기 |
| `/rehearsal/[id]` | S9 리허설 뷰어 |
| `/short/time` | B2-1a 날짜 · 이용 시간 |
| `/short/reserve` | T2-4 바로 예약 |
| `/short/done/[id]` | T2-5 완료 |
| `/short/backup/[id]` | S10-1 백업 자리 고르기 |
| `/recurring` | T1-0 방식 선택 + T1-0a modal |
| `/recurring/calendar` | T1-0a 캘린더 일정 선택 |
| `/recurring/manual` | T1-0b-1~3 직접 정하기 |
| `/recurring/results` | T1-1a / T1-1a′ 자리 검색 결과 |
| `/recurring/spot/[id]` | T1-1b-A / T1-1b-B / T1-1b-B′ |
| `/recurring/substitute/[date]` | T1-2 대체 자리 고르기 (지도) |
| `/recurring/confirm` | T1-3-A / T1-3-B 예약 확인 |
| `/recurring/done/[id]` | T1-4-A / T1-4-B 완료 |
| `/notify/ending` | E-1 끝나기 전 알림 |
| `/tickets`, `/tickets/[sid]` | 내 이용권, E-2/R-1 이용 중 (+ E-3 연장, R-2 종료 시트) |
| `/tickets/[sid]/extended` | E-4 연장 완료 |
| `/tickets/[sid]/ended` | R-3 종료 · 환불 |
| `/notify/refund` | R-4 환불 완료 알림 |
