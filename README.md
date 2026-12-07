# 월릿 백엔드 (financeApp_backend)

수기 거래를 단일 원천(Single Source of Truth)으로 삼아 월급 비율 예산, 오늘의 권장 소비액, 월간 리포트, 청년정책 동기화, Android 금융 알림 자동 파싱을 제공하는 Node.js + Express + TypeScript REST API 서버입니다.

## 한눈에 보기

- **해결하는 문제:** 홈 대시보드, 소비 캘린더, 월간 리포트가 동일한 확정(`CONFIRMED`) 거래와 예산 주기 스냅샷을 기준으로 일관된 수치를 계산하도록 합니다.
- **핵심 기능:** 12개 항목 비율 기반 월급 예산 및 일일 권장 소비액 계산 · 거래 CRUD 및 환불/정산 반영 · 사용자 커스텀 카테고리 트리 · 고정지출 납부 예정 매칭 · Android 금융 알림 파싱 및 중복 방지 · 온통청년 정책 스케줄 동기화 및 Gemini 카드 요약 생성
- **관련 저장소:** [financeApp_client](https://github.com/hyunsung213/financeApp_client) (Flutter 모바일 앱)
- **상세 API 명세:** [API_SPEC.md](./API_SPEC.md)
- **브랜치 안내:** 현재 `main` 브랜치는 핵심 REST API, 13종 Sequelize 모델, 8개 Jest 테스트 스위트를 포함합니다. 최근 아쉬운 소비 홈 섹션, 추가 RLS 마이그레이션 및 운영 TLS 강화 등은 `feature/recent-regrettable-spending` 브랜치에서 개발 중입니다.

## 아키텍처 & 디렉터리 구조

Express 5 라우터 → Zod 요청 검증 미들웨어 → Supabase JWT 인증 미들웨어 → 도메인 서비스 → Sequelize 6 (PostgreSQL / Supabase) 구조로 계층을 분리했습니다.

```text
├── src/
│   ├── app.ts                    # Express 앱, CORS 및 라우터 마운트
│   ├── server.ts                 # DB 연결 확인, HTTP 서버 기동, 청년정책 스케줄러 실행
│   ├── dbSync.ts                 # Sequelize 모델 스키마 동기화 스크립트
│   ├── seed.ts                   # 로컬 개발용 샘플 시나리오 시드 스크립트
│   ├── config/                   # 환경변수 Zod 스키마(env.ts), Sequelize 연결(database.ts)
│   ├── constants/                # 시스템 카테고리 카탈로그(categoryCatalog.ts), 예산 플랜 정의(budgetPlan.ts)
│   ├── controllers/              # 도메인별 HTTP 요청 핸들러 (9개 컨트롤러)
│   ├── middleware/               # Supabase JWT 인증(auth.ts), Zod 검증(validation.ts), 에러 핸들러(errors.ts)
│   ├── models/index.ts           # Sequelize 모델 13종 및 연관관계 정의
│   ├── routes/                   # 도메인별 Express 라우터 (8개 라우터)
│   ├── services/                 # 예산 주기, 일일 예산, 리포트, 거래, 고정지출, 알림 파서, 청년정책 동기화/Gemini 문구
│   ├── types/express.d.ts        # Express Request authUser 타입 확장
│   ├── utils/                    # KST 날짜 계산(dates.ts), AppError, ID 생성, BigInt/Decimal 직렬화
│   └── validators/schemas.ts     # 도메인별 Zod 입력/쿼리 검증 스키마
├── supabase/migrations/          # 소비 평가, 카테고리 커스텀/인덱스, 정책 URL 확장, 예산 주기 리팩터링 SQL (5개)
└── tests/
    ├── categoryCatalog.test.ts           # 시스템 카테고리 카탈로그 무결성 검증
    ├── dailyBudgetService.test.ts        # 오늘 권장 소비액·잔액·페이스 계산 단위 테스트
    ├── dates.test.ts                     # KST 날짜·급여 주기 범위 계산 테스트
    ├── notificationParsers.test.ts       # 금융 알림 정규식 파서 및 카테고리 추정 테스트
    ├── policyPresentationService.test.ts # 정책 카드 문구 생성/fallback·마감 라벨 테스트
    ├── policyServiceSync.test.ts         # 청년정책 페이지네이션 동기화 및 중복 처리 테스트
    ├── transactionValidation.test.ts     # 거래 입력 Zod 검증 테스트
    └── youthPolicyApiService.test.ts     # 온통청년 XML/JSON 응답 파싱 테스트
```

## 주요 기능 (모듈별)

### 1. 비율 기반 월급 예산 & 일일 권장 소비액 (`dailyBudgetService`, `budgetCycleService`)
- 월급을 지출 대분류 10개·저축·투자 총 12개 항목(합계 100%)에 비율로 배분합니다.
- 실제 급여 수입이 등록되면 새 예산 주기를 생성하고, 추가 수입은 현재 주기의 스냅샷 비율대로 예산을 증액합니다.
- `PENDING`, `EXCLUDED` 및 미래 날짜 거래는 사용가능 잔액에서 제외하며, 고정지출 거래와 예정 occurrence는 이중 차감하지 않습니다.

```text
categoryBudget = floor(salarySnapshot × categoryPercentage / 100)
usableBudget = 고정지출·저축·투자를 제외한 지출 대분류 예산의 합계
remainingUsable = usableBudget - confirmed (amount - refundedAmount) 지출
todayRecommended = max(0, floor(remainingUsable / 오늘 포함 다음 월급일까지 남은 일수))
remainingToday = todayRecommended - 오늘의 확정 사용가능 지출
```

- `todayRecommended`는 음수가 되지 않으며, `remainingToday`는 당일 권장액을 초과하면 음수로 표시됩니다.
- `/api/home` 응답은 `budget.calculationMode: "CATEGORY_PERCENTAGE_ALLOCATION"`을 반환하며, 예산 비율 관리에는 `GET/PUT /api/finance/budget-plan`을 사용합니다.

### 2. 거래 · 환불 · 카테고리 · 고정지출 (`transactionController`, `categoryService`, `fixedExpenseService`)
- 지출(`EXPENSE`)·수입(`INCOME`)·저축/투자(`SAVING`) 거래의 CRUD와 소비 평가(`GOOD`, `NORMAL`, `REGRETTABLE`, `BAD`)를 지원합니다.
- 환불·정산·K-Pass 환급액(`PATCH /api/transactions/:id/refund`)을 누적 반영해 순지출만 예산과 리포트에 계산합니다.
- 시스템 대분류·중분류 트리를 기본 제공하며, 사용자 커스텀 카테고리 생성 및 시스템 카테고리 사용자별 오버라이드를 지원합니다.
- 고정지출 등록 시 월간/연간 납부 예정(occurrence)을 생성하고 실제 거래와 매칭(`PAID`)할 수 있습니다.

### 3. Android 금융 알림 자동 등록 (`notificationService`, `notificationParsers`)
- 허용 패키지(`NOTIFICATION_ALLOWED_PACKAGES`)의 금융 알림을 수신해 승인·취소·이체 유형, 금액, 가맹점을 정규식으로 파싱하고 카테고리를 추정합니다.
- `(userId, eventId)` 유니크 제약으로 동일 알림이 중복 전송되어도 거래가 한 번만 생성됩니다.

### 4. 청년정책 동기화 · 맞춤 추천 · AI 카드 문구 (`policyService`, `youthPolicyApiService`, `policyPresentationService`, `youthPolicyScheduler`)
- 온통청년 청년정책 API를 `node-cron`으로 기본 매일 오후 6시(KST)에 전체 페이지 동기화하며, 일시적 업스트림 오류 시 자동 재시도합니다.
- 신규 정책에만 `GEMINI_API_KEY`로 카드 요약 문구를 생성하고, 키가 없거나 호출에 실패하면 원문 기반 fallback 문구를 사용합니다.
- `PUT /api/profile`로 저장한 만 나이·거주 지역을 기준으로 `GET /api/policies/recommended` 맞춤 추천을 제공하며, 관심 정책 북마크와 소비 캘린더 마감일 등록을 지원합니다.

## 주요 API

| Method | Path | 설명 |
| --- | --- | --- |
| `GET` | `/health` | 헬스 체크 |
| `GET` | `/api/home` | 오늘 권장 소비액, 남은 예산, 소비 페이스, 추가 저축 예상 |
| `GET` / `PUT` | `/api/profile` | 사용자 프로필(만 나이, 거주 지역) 조회 및 수정 |
| `GET` / `PUT` | `/api/finance/setting` | 월급 및 월급일 설정 |
| `GET` / `PUT` | `/api/finance/budget-plan` | 지출 대분류 10개·저축·투자(총 100%) 월급 비율 설정 |
| `GET` / `POST` / `PATCH` | `/api/finance/allocations` | 레거시 예산 배분 조회/생성/수정 (`budget-plan` 사용 권장) |
| `POST` / `GET` / `PATCH` / `DELETE` | `/api/transactions` | 거래 CRUD 및 기간·카테고리·상태 필터 (`GET /:id` 포함) |
| `PATCH` | `/api/transactions/:id/refund` | 환불·정산·K-Pass 환급액 누적 등록 |
| `GET` | `/api/reports/summary` | 수입·지출·저축·투자 요약 |
| `GET` | `/api/reports/daily` | 일별 수입·지출, 권장 소비액, 차이 및 무지출 일수 |
| `GET` | `/api/reports/monthly` | 월별 수입·지출·저축·투자 추이 |
| `GET` | `/api/reports/categories` | 대분류 카테고리별 지출 통계 |
| `GET` | `/api/reports/budget` | 대분류별 계획·사용·잔액·사용률 |
| `GET` | `/api/reports/pace` | 현재 주기 소비 속도 분석 |
| `GET` / `POST` | `/api/fixed-expenses` | 고정지출 및 납부 예정(occurrence) 조회·등록 |
| `POST` | `/api/fixed-expenses/occurrences/:occurrenceId/match` | 납부 예정 항목과 실제 거래 매칭 |
| `POST` | `/api/notifications` | Android 금융 알림 수신 및 카드 승인 자동 거래 등록 |
| `GET` | `/api/policies` | 청년정책 검색 및 카테고리·지역·나이·마감 상태 필터 |
| `GET` | `/api/policies/recommended` | 사용자 프로필(나이·지역) 기반 맞춤 정책 추천 |
| `GET` | `/api/policies/:id` | 청년정책 상세 조회 |
| `POST` | `/api/policies/sync` | 온통청년 API 동기화 및 신규 정책 카드 문구 생성 |
| `POST` | `/api/policies/:id/enrich` | 특정 정책 카드 문구 재생성 |
| `POST` | `/api/policies/enrich-all` | 전체 저장 정책 카드 문구 일괄 생성/재사용 |
| `GET` / `POST` / `DELETE` | `/api/policies/bookmarks`, `/api/policies/:id/bookmark` | 관심 정책 목록 조회 및 북마크 등록/해제 |
| `GET` / `POST` / `DELETE` | `/api/policies/calendar`, `/api/policies/:id/calendar` | 정책 마감일 캘린더 일정 조회 및 등록/해제 |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/categories`, `/api/categories/tree`, `/api/categories/:id` | 평면/트리 카테고리 조회, 커스텀 생성·오버라이드·비활성화 |

## 데이터 모델 (Sequelize)

`src/models/index.ts`에 `User`, `UserFinanceSetting`, `BudgetAllocation`, `BudgetCycle`, `BudgetCycleAllocation`, `Category`, `Transaction`, `FixedExpense`, `FixedExpenseOccurrence`, `NotificationInbox`, `Policy`, `PolicyBookmark`, `PolicyCalendarEvent` 총 13개 모델과 연관관계를 정의했습니다. 금액 컬럼은 PostgreSQL `BIGINT`, 예산 비율은 `DECIMAL(5,2)`로 저장합니다.

## 기술 스택

`Node.js` · `TypeScript` · `Express 5` · `Sequelize 6` · `PostgreSQL` · `Supabase Auth` · `Zod` · `node-cron` · `fast-xml-parser` · `Gemini API` · `Jest`

## 환경변수 및 실행 방법

### 환경변수 설정

`.env.example`을 복사해 `.env` 파일을 생성한 뒤 필요한 값을 입력합니다.

| 변수 | 필수 여부 | 설명 |
| --- | --- | --- |
| `DATABASE_URL` | 필수 | PostgreSQL 연결 문자열 (Supabase Session Pooler `5432` 권장) |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | 필수 | Supabase Auth JWT 검증용 프로젝트 URL 및 익명 키 |
| `SUPABASE_SERVICE_ROLE_KEY` | 선택 | 서버 권한 작업이 필요할 때 사용 |
| `YOUTH_POLICY_API_KEY` | 필수 | 온통청년 청년정책 Open API 키 (백엔드 전용) |
| `YOUTH_POLICY_API_URL` | 선택 | 온통청년 API 엔드포인트 (기본값: 공식 `getPlcy` URL) |
| `POLICY_SYNC_SCHEDULER_ENABLED`, `POLICY_SYNC_CRON`, `POLICY_SYNC_TIMEZONE`, `POLICY_SYNC_PAGE_SIZE` | 선택 | 일일 자동 동기화 활성화 여부·주기(기본 `0 18 * * *`, `Asia/Seoul`, `100`) |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | 선택 | 신규 정책 카드 요약 문구 생성용 API 키 및 모델(기본 `gemini-2.5-flash`) |
| `NOTIFICATION_ALLOWED_PACKAGES` | 선택 | 허용할 Android 금융 앱 패키지명 목록(쉼표 구분) |
| `CORS_ORIGIN` | 선택 | 허용할 클라이언트 Origin 목록(쉼표 구분, 기본 `http://localhost:3000`) |
| `DB_SSL` | 선택 | DB TLS 연결 사용 여부 (기본 `true`) |
| `DEV_AUTH_BYPASS` | 선택 | 로컬 개발 시 인증 우회 여부 (기본 `false`, `NODE_ENV=production`에서는 무시) |

> **보안 참고사항**
> - 인증은 Supabase JWT에서 추출한 사용자 ID를 사용하며 클라이언트가 보낸 `userId`는 신뢰하지 않습니다.
> - 현재 `src/config/database.ts`는 `DB_SSL=true`일 때 로컬/Pooler 편의를 위해 `rejectUnauthorized: false`를 사용합니다. 운영 환경 배포 시에는 Supabase CA 인증서를 설정하고 `rejectUnauthorized: true`로 강화하는 것을 권장합니다.
> - 운영 배포 전 반드시 `DEV_AUTH_BYPASS=false`로 유지하고, 실제 비밀번호와 API 키는 `.env`에만 보관하세요.

### 설치 및 실행

```bash
# 1. 의존성 설치
npm install

# 2. Sequelize 모델 테이블 동기화 (운영에서는 별도 마이그레이션 권장)
npm run db:sync

# 3. 개발용 샘플 데이터 시드
#    월급 2,500,000원(저축 20% · 투자 10% · 고정지출 25% · 가용 지출 45%)과 최근 7일 거래 생성
npm run seed

# 4. 개발 서버 실행 (http://localhost:4000, Android 에뮬레이터는 http://10.0.2.2:4000)
npm run dev

# 5. 검증 및 빌드
npm run typecheck
npm test
npm run build
```
