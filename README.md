# Finance Backend MVP

<!-- portfolio:features:start -->
## 월릿(financeApp) — 수기 입력 중심 가계부 앱

> 월급 비율 예산으로 오늘 쓸 수 있는 금액을 계산하고 거래·리포트·청년정책을 함께 보여 주는 가계부 앱임

20\~30대가 직접 입력하는 거래를 단일 원천으로 삼아 홈, 캘린더, 리포트가 같은 확정 거래를 다시 계산하는 가계부 앱이다. 월급(정기 수입)을 지출 대분류·저축·투자에 비율로 나누고, 다음 수입일까지 남은 날수로 오늘 권장 소비액을 구한다. 청년정책 공공 API를 서버가 동기화해 나이·지역별 추천과 캘린더 마감 알림을 제공하고, Android 금융앱 알림을 읽어 카드 승인 거래를 자동 등록한다. Flutter 앱과 Node.js(Express) REST API 서버를 팀으로 나눠 개발했다.

- **기간:** 2026.08.16 – 2026.10.09
- **형태:** 팀 프로젝트
- **내 역할:** Flutter 클라이언트 초기 구축·목업 기반 화면 개편, 백엔드 청년정책 동기화·AI 카드 문구·카테고리 커스터마이징·비율 예산 주기 모델 담당. 커밋 14/75(백엔드 10/30, 클라이언트 4/45, 전체 브랜치 기준)
- **진행 상태:** 동작하는 프로토타입
- **저장소:** [financeApp_client](https://github.com/hyunsung213/financeApp_client) (앱) · [financeApp_backend](https://github.com/hyunsung213/financeApp_backend) (백엔드)
- **이 저장소:** 백엔드

### 주요 기능

#### 예산 · 홈

- **비율 기반 월급 예산** — 월급을 지출 대분류 10개·저축·투자 12개 항목에 비율(합계 100%)로 배분하고 항목별 금액을 계산한다. 설정 화면에서 비율을 조정하면 합계 진행률과 미리보기를 보여 준다.
- **오늘 쓸 수 있는 돈** — 고정지출·저축·투자를 뺀 사용가능 예산에서 확정 지출(환불 반영)을 빼고 다음 수입일까지 남은 날수로 나눠 오늘 권장 소비액과 남은 금액, 소비 속도를 홈에 보여 준다. 수치는 단위 테스트로 검증한다.
- **급여 주기 자동 전환** — 실제 급여 수입이 들어오면 새 예산 주기를 만들고, 추가 수입은 현재 주기 비율대로 예산에 더한다. 미래 날짜 수입은 보류하며 사용자당 활성 주기를 1개로 제한한다.
- **최근 아쉬운 소비** — 소비 평가(좋음·보통·아쉬움)가 아쉬움인 최근 거래를 홈에 모아 보여 주고 홈 화면 설정에서 섹션 표시를 켜고 끌 수 있다.

#### 거래 입력 · 카테고리

- **수기 거래 입력** — 지출·수입·저축·투자 거래를 금액, 날짜, 상호, 메모, 카테고리, 소비 평가와 함께 직접 입력하고 수정·삭제한다. 저장하면 성공 오버레이를 띄운다.
- **환불·정산 반영** — 거래에 환불·정산·K-Pass 환급액을 누적 등록해 순지출만 예산과 리포트에 반영한다.
- **카테고리 트리·커스텀** — 시스템 대분류·중분류 트리를 쓰고 사용자가 카테고리를 추가·수정·비활성화하거나 시스템 카테고리를 사용자별로 덮어쓴다. 앱에서는 카테고리 관리·편집 화면을 제공한다.
- **고정지출 관리** — 고정지출을 등록하면 납부 예정(occurrence)이 만들어지고, 실제 거래와 연결해 납부 처리한다. 고정지출 거래는 사용가능 예산에서 이중 차감하지 않는다.

#### 자동 수집

- **금융 알림 자동 등록** — Android 알림 리스너가 허용 목록의 카드·은행·간편결제 앱 알림을 수집해 서버로 보낸다. 서버는 승인·취소·이체 등 유형, 금액, 가맹점을 정규식으로 파싱하고 가맹점 키워드로 카테고리를 추정해 카드 승인 거래를 만든다. 신뢰도가 높으면 확정, 낮으면 검토 대기로 둔다.
- **중복 알림 방지** — 알림마다 이벤트 ID를 만들고 사용자별 유니크 제약으로 같은 알림이 두 번 들어와도 거래를 한 번만 만든다.

#### 캘린더 · 리포트

- **소비 캘린더** — 날짜별 지출 사용률을 그라데이션 게이지 링으로 보여 주고 날짜를 누르면 그날 거래 목록과 추가 입력이 열린다. 저장해 둔 정책 마감일 배지도 함께 표시한다.
- **월간 리포트** — 수입·지출·저축·투자 요약, 일별 지출 추이, 카테고리별 비율을 차트(fl_chart)로 보여 주고 전월 대비 변화, 최다 지출 카테고리·날짜·주차를 인사이트로 계산한다. 월 선택 시트와 카테고리별 상세, 주차·월별 비교 화면이 있다.
- **대분류별 예산 현황** — 대분류마다 계획 금액, 사용 금액, 잔액, 사용률을 계산하고 예산을 넘긴 항목에 초과 배지를 붙인다.

#### 청년정책

- **정책 자동 동기화** — 온통청년 청년정책 API를 서버가 매일 오후 6시(KST)에 node-cron으로 전체 동기화한다. 일시 오류는 재시도하고 긴 URL·대량 적재는 나눠 저장한다.
- **AI 정책 카드 문구** — 새로 들어온 정책에만 Gemini로 카드용 요약 문구를 만들고 키가 없거나 실패하면 원문 기반 문구로 대신한다. 원문 해시가 같으면 재사용한다.
- **맞춤 추천·검색** — 프로필에 저장한 나이와 거주지역으로 맞는 정책을 추천하고, 카테고리·키워드로 전체 정책을 검색한다. 앱은 추천·전체·관심 목록과 상세 화면을 둔다.
- **관심·캘린더 등록** — 정책을 관심 목록에 담고 신청 마감일을 소비 캘린더에 등록하면 D-day 배지로 보여 준다.

#### 계정 · 설정 · 인프라

- **Supabase 인증** — 이메일 가입·로그인·비밀번호 찾기·이메일 인증을 Supabase Auth로 처리하고 앱이 액세스 토큰을 서버에 보낸다. 서버는 토큰으로 사용자를 확인하며 클라이언트가 보낸 userId는 쓰지 않는다. 처음 사용자는 온보딩에서 수입과 예산을 설정한다.
- **생체 앱 잠금** — 설정에서 앱 잠금을 켜면 기기 생체·화면잠금 인증(local_auth)을 통과해야 앱이 열린다.
- **표시 설정** — 다크 모드, 금액 표시(정확·간단), 홈 섹션 표시, 알림 권한 안내 설정을 둔다.
- **웹 데모 모드** — DEMO_MODE로 빌드하면 Dio 어댑터가 서버 응답을 브라우저 안에서 흉내 내 샘플 데이터로 모든 화면을 서버 없이 확인할 수 있다.
- **DB 접근 제어** — Supabase 마이그레이션으로 행 수준 보안 정책과 최소 권한, 카테고리 인덱스를 적용하고 운영에서는 DB TLS 인증서 검증을 요구한다.

### 구조

- 앱: Flutter(Dart 3) + Riverpod 3 + go_router, Dio로 서버 호출, fl_chart·table_calendar로 차트·달력 — 홈·캘린더·리포트·정책·마이 5탭
- Android 네이티브: Kotlin NotificationListenerService와 Room 저장소로 금융앱 알림을 수집해 MethodChannel·EventChannel로 Flutter에 전달
- 백엔드: Node.js + Express 5 + TypeScript, Zod 검증, Sequelize 6 — 거래·예산·리포트·정책·카테고리·고정지출·알림 라우터
- DB·인증: Supabase PostgreSQL(모델 13종, 마이그레이션 SQL)과 Supabase Auth JWT
- 외부 API: 온통청년 청년정책 API, Google Gemini(카드 문구 생성)
- 테스트: 서버 Jest 8개 파일, 앱 flutter_test 위젯·단위 테스트

### 기술 스택

`Flutter` · `Dart` · `Riverpod` · `go_router` · `Dio` · `Kotlin` · `Node.js` · `TypeScript` · `Express` · `Sequelize` · `PostgreSQL` · `Supabase` · `Zod` · `Jest` · `Gemini API`

<!-- portfolio:features:end -->


20~30대 사용자를 위한 수기 입력 중심의 가계부/개인 소비관리 REST API입니다. Transaction을 단일 원천으로 사용하고, Home과 Report가 같은 `CONFIRMED` 거래를 재계산합니다.

## 기술 스택

Node.js, TypeScript, Express 5, Sequelize 6, PostgreSQL/Supabase, Supabase Auth, Zod, Jest.

프론트엔드 연동 명세는 [API_SPEC.md](./API_SPEC.md)를 참고하세요.

## 폴더 구조

```text
src/
  config/ middleware/ controllers/ routes/ services/ validators/ utils/ models/
  app.ts server.ts seed.ts dbSync.ts
tests/dailyBudgetService.test.ts
```

## 실행

1. `.env.example`을 참고해 `.env`를 설정합니다. `DATABASE_URL`은 `DATABASE_URL=...` 형식으로 작성해야 합니다.
2. Express + Sequelize 장기 실행 백엔드는 Supabase Session Pooler `5432` 연결을 사용합니다.
3. `npm install` 후 `npm run db:sync`로 Sequelize 모델을 DB 테이블에 동기화합니다. 운영 환경에서는 별도 migration 도구 사용을 권장합니다.
4. `npm run seed`로 개발용 샘플 데이터를 넣습니다. `[SEED]` 정책은 mock 데이터입니다. seed는 전용 사용자 데이터를 재생성하므로 반복 실행해도 같은 시나리오를 확인할 수 있습니다.
5. `npm run dev`로 `http://localhost:4000`에서 실행합니다. Android Emulator에서는 `http://10.0.2.2:4000`을 사용합니다.
6. `npm test`, `npm run typecheck`, `npm run build`로 검증합니다.

청년정책 동기화를 사용하려면 `.env`에 `YOUTH_POLICY_API_KEY`를 설정합니다. 서버가 실행 중이면 기본적으로 한국시간 매일 오후 6시에 지역·나이 필터 없이 전체 정책을 동기화합니다. 이미 저장된 정책은 원문만 갱신하고, 새로 추가된 정책에만 `GEMINI_API_KEY`로 카드용 AI 문구를 생성합니다. AI 키가 없거나 호출에 실패하면 원문 기반 fallback 문구를 사용합니다. API 키는 백엔드에서만 사용하며 프론트엔드로 전달하지 않습니다. 공식 API 주소는 `YOUTH_POLICY_API_URL`로 변경할 수 있습니다. `POLICY_SYNC_SCHEDULER_ENABLED=false`로 스케줄러를 끌 수 있고, `POLICY_SYNC_CRON`, `POLICY_SYNC_TIMEZONE`, `POLICY_SYNC_PAGE_SIZE`로 실행 시간을 조정할 수 있습니다.

사용자 맞춤 정책은 `PUT /api/profile`로 나이와 거주지역을 저장한 뒤 `GET /api/policies/recommended`로 조회합니다. 개발용 seed 사용자는 기본값으로 25세·광주가 저장됩니다.

`DB_SSL=true`가 기본값이며, `pg` 드라이버에 TLS를 요구하면서 로컬 인증서 검증은 비활성화한 설정을 사용합니다. 운영 환경에서는 Supabase CA 인증서를 내려받아 `rejectUnauthorized: true`와 root certificate를 설정하세요.

개발 중 로그인 없이 API를 호출하려면 `.env`에서 `DEV_AUTH_BYPASS=true`로 설정합니다. 이 옵션은 `NODE_ENV=production`에서는 무시되며, 개발용 seed 사용자(`seed@example.local`)로 요청을 처리합니다. 운영 배포 전 반드시 `DEV_AUTH_BYPASS=false`로 설정하세요.

현재 seed 시나리오는 월급 2,500,000원을 지출 대분류 10개·저축·투자에 총 100% 배분합니다. 저축 20%(500,000원), 투자 10%(250,000원), 고정지출 25%(625,000원)이며, 나머지 지출 대분류의 합계는 45%(1,125,000원)입니다. 최근 7일 거래에는 16,400원의 고정지출과 122,200원의 일반 지출이 포함되므로, 현재 사용가능 잔액은 1,002,800원입니다.

## 주요 API

| Method | Path | 설명 |
|---|---|---|
| GET | `/health` | 헬스 체크 |
| GET | `/api/home` | 오늘 권장 소비액, 남은 예산, pace, 추가 저축 예상 |
| GET/PUT | `/api/finance/setting` | 월급/월급일 설정 |
| GET/PUT | `/api/finance/budget-plan` | 지출 대분류 10개·저축·투자의 전체 월급 비율 설정 |
| GET | `/api/finance/allocations` | 이전 예산 배분 조회(쓰기 API는 폐기) |
| POST/GET/PATCH/DELETE | `/api/transactions` | 거래 CRUD 및 필터 |
| PATCH | `/api/transactions/:id/refund` | 환불·정산·K-Pass 누적 등록 |
| GET | `/api/reports/summary` | 수입/지출/저축/투자 요약 |
| GET | `/api/reports/daily` | 일별 수입·지출/권장액/차이 및 무지출 일수 |
| GET | `/api/reports/monthly` | 월별 추이 |
| GET | `/api/reports/categories` | 카테고리 통계 |
| GET | `/api/reports/budget` | 대분류별 계획·사용·잔액·사용률 |
| GET | `/api/reports/pace` | 현재 소비속도 |
| GET/POST | `/api/fixed-expenses` | 고정지출 및 occurrence |
| POST | `/api/notifications` | Android 금융 알림 수신 및 카드 승인 자동 거래 등록 |
| GET | `/api/policies` | 정책 검색/필터 |
| POST | `/api/policies/sync` | 전체 정책 동기화 및 신규 정책 카드 문구 생성 |
| POST | `/api/policies/:id/enrich` | 특정 정책 카드 문구 재생성 |
| POST | `/api/policies/enrich-all` | 저장된 전체 정책 카드 문구 일괄 생성 |
| POST/DELETE | `/api/policies/:id/bookmark` | 관심 정책 등록/삭제 |
| GET | `/api/policies/bookmarks` | 관심 정책 및 마감일 요약 조회 |
| GET | `/api/categories` | 현재 사용자에게 적용되는 카테고리 평면 목록 |
| GET | `/api/categories/tree` | 대분류·중분류 트리 조회 |
| POST | `/api/categories` | 사용자 대분류·중분류 생성 |
| PATCH | `/api/categories/:id` | 사용자 카테고리 수정 또는 시스템 카테고리 사용자별 override |
| DELETE | `/api/categories/:id` | 현재 사용자 기준 카테고리 비활성화 |

## Daily Budget 계산

```text
categoryBudget = floor(salarySnapshot × categoryPercentage / 100)
usableBudget = 고정지출·저축·투자를 제외한 지출 대분류 예산의 합계
remainingUsable = usableBudget - confirmed (amount - refundedAmount) 지출
todayRecommended = max(0, floor(remainingUsable / 오늘 포함 다음 월급일까지 남은 일수))
remainingToday = todayRecommended - 오늘의 확정 사용가능 지출
```

`remainingToday`는 오늘 권장액을 초과하면 음수가 될 수 있습니다. `todayRecommended` 자체는 음수가 되지 않습니다.

월급 예산은 지출 대분류 10개·저축·투자의 12개 항목을 사용하며, 전체 비율의 합계는 100%여야 합니다. `PENDING`, `EXCLUDED`, 다음 날짜의 확정 거래는 사용가능 잔액에서 제외됩니다. 고정지출 거래와 예정 occurrence는 사용가능 예산을 이중 차감하지 않습니다. 실제 급여 수입만 주기를 전환하며, 추가 수입은 현재 주기의 스냅샷 비율대로 각 예산을 늘립니다.

Home 응답은 `budget.calculationMode: "CATEGORY_PERCENTAGE_ALLOCATION"`를 반환합니다. 새 프론트엔드는 `GET/PUT /api/finance/budget-plan`으로 전체 비율을 관리해야 합니다.

## Sequelize 모델

`src/models/index.ts`에 User, UserFinanceSetting, BudgetAllocation, BudgetCycle, BudgetCycleAllocation, Category, Transaction, FixedExpense, FixedExpenseOccurrence, NotificationInbox, Policy, PolicyBookmark, PolicyCalendarEvent 모델과 관계를 정의했습니다. 금액은 PostgreSQL `BIGINT`, allocation percentage는 `DECIMAL(5,2)`로 저장합니다.

## 보안

Supabase JWT의 user id를 서버에서 사용하며 클라이언트가 전달한 userId는 신뢰하지 않습니다. 실제 DB 비밀번호는 `.env`에만 저장하고 `.env.example`이나 Git에 커밋하지 마세요.
