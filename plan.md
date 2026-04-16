# MemoGrass - GitHub 잔디 스타일 메모 앱 프로젝트 계획

## Context

풀스택 개발자 취업을 목표로, 서비스 개발의 기초(인증, DB설계, API설계, 테스트, CI/CD, 배포, 아키텍처)를 체계적으로 경험하기 위한 개인 프로젝트. GitHub 잔디처럼 메모 작성 이력을 히트맵으로 시각화하는 웹앱 & 모바일앱을 만든다.

## 기술 스택

| 영역 | 기술 |
|------|------|
| Backend | NestJS (TypeScript) |
| Web Frontend | Next.js |
| Mobile | React Native |
| Database | PostgreSQL |
| ORM | Prisma (타입 안전, 마이그레이션 관리 용이) |
| Auth | JWT (Access/Refresh) + OAuth (Google, GitHub) |
| Infra | Docker + AWS (ECS Fargate + RDS) |
| CI/CD | GitHub Actions |
| Monorepo | Turborepo + pnpm |
| Testing | Jest, Supertest, React Testing Library, Detox(E2E) |

## 프로젝트 구조

```
memograss/
├── turbo.json
├── package.json
├── packages/
│   ├── shared/              # 공유 타입, 유틸, 상수
│   │   ├── src/
│   │   │   ├── types/       # Memo, User, HeatmapData 등 DTO/인터페이스
│   │   │   ├── utils/       # 날짜 처리, 유효성 검사 등
│   │   │   └── constants/   # API 경로, 에러 코드
│   │   └── package.json
│   └── ui/                  # 웹/모바일 공유 가능한 UI 로직 (hooks 등)
├── apps/
│   ├── api/                 # NestJS 백엔드
│   │   ├── src/
│   │   │   ├── auth/        # 인증 모듈 (JWT + OAuth)
│   │   │   ├── memo/        # 메모 CRUD 모듈
│   │   │   ├── user/        # 유저 모듈
│   │   │   ├── heatmap/     # 히트맵 데이터 집계 모듈
│   │   │   ├── common/      # Guards, Interceptors, Filters, Pipes
│   │   │   └── prisma/      # Prisma 서비스, 마이그레이션
│   │   ├── test/            # E2E 테스트
│   │   └── Dockerfile
│   ├── web/                 # Next.js 웹앱
│   │   ├── src/
│   │   │   ├── app/         # App Router 페이지
│   │   │   ├── components/  # 히트맵, 메모에디터 등
│   │   │   ├── hooks/       # 커스텀 훅
│   │   │   └── lib/         # API 클라이언트, 인증 유틸
│   │   └── Dockerfile
│   └── mobile/              # React Native (Expo)
│       ├── src/
│       │   ├── screens/
│       │   ├── components/
│       │   ├── hooks/
│       │   └── lib/
│       └── app.json
├── docker-compose.yml       # 로컬 개발용
├── .github/
│   └── workflows/           # CI/CD 파이프라인
└── infra/                   # AWS CDK 또는 Terraform
```

## DB 스키마 설계

```
USER
- id: uuid (PK)
- email: string (UNIQUE)
- password_hash: string (nullable, OAuth 유저)
- nickname: string
- profile_image_url: string
- provider: string ("local" | "google" | "github")
- provider_id: string (nullable)
- created_at: timestamp
- updated_at: timestamp

MEMO
- id: uuid (PK)
- user_id: uuid (FK → USER)
- title: string
- content: text
- tags: string[]
- memo_date: date (작성 대상 날짜, 히트맵용)
- created_at: timestamp
- updated_at: timestamp

REFRESH_TOKEN
- id: uuid (PK)
- user_id: uuid (FK → USER)
- token_hash: string
- expires_at: timestamp
- created_at: timestamp

관계: USER 1:N MEMO, USER 1:N REFRESH_TOKEN
```

**핵심 포인트:**
- `memo_date` 필드를 별도로 두어 히트맵 집계 시 `created_at`이 아닌 사용자가 지정한 날짜 기준으로 표시
- `tags`는 PostgreSQL 배열 타입 활용 (별도 테이블 불필요한 수준)
- Refresh Token은 DB 저장으로 강제 로그아웃/토큰 폐기 지원

## 핵심 API 설계

```
# Auth
POST   /auth/signup              # 이메일 회원가입
POST   /auth/login               # 이메일 로그인 → Access + Refresh Token
POST   /auth/refresh             # Access Token 갱신
POST   /auth/logout              # Refresh Token 폐기
GET    /auth/google              # Google OAuth 시작
GET    /auth/google/callback     # Google OAuth 콜백
GET    /auth/github              # GitHub OAuth 시작
GET    /auth/github/callback     # GitHub OAuth 콜백

# User
GET    /users/me                 # 내 프로필 조회
PATCH  /users/me                 # 프로필 수정

# Memo
POST   /memos                    # 메모 생성
GET    /memos                    # 메모 목록 (페이지네이션, 필터링)
GET    /memos/:id                # 메모 상세
PATCH  /memos/:id                # 메모 수정
DELETE /memos/:id                # 메모 삭제

# Heatmap
GET    /heatmap?year=2026        # 연간 히트맵 데이터 (날짜별 메모 수)
GET    /heatmap/:date            # 특정 날짜의 메모 목록
```

## 개발 로드맵 (10주, 2.5개월)

### Phase 1: 기반 구축 (Week 1-2)

**목표:** 개발 환경과 프로젝트 뼈대를 잡는다.

| 작업 | 학습 포인트 |
|------|------------|
| Turborepo + pnpm workspace 설정 | 모노레포 의존성 관리, 빌드 캐싱 |
| NestJS 모듈 구조 설계 | DI, 모듈 시스템, 레이어드 아키텍처 |
| Prisma 스키마 정의 + 마이그레이션 | DB 마이그레이션 전략, 스키마 버전 관리 |
| Docker Compose로 PostgreSQL + API | 컨테이너 네트워킹, 환경변수 관리 |
| ESLint + Prettier + Husky + lint-staged | 코드 품질 자동화, Git hooks |

**검증:**
- [ ] `pnpm dev`로 API(3000) + Web(3001) + PostgreSQL(5432) 모두 기동 확인
- [ ] `curl http://localhost:3000/health` → `{ "status": "ok", "db": "connected" }` 응답
- [ ] Prisma Studio에서 DB 테이블 생성 확인
- [ ] `pnpm lint` + `pnpm format:check` 동작
- [ ] Git commit 시 Husky pre-commit hook이 lint-staged 실행

### Phase 2: 인증 시스템 (Week 3-4)

**목표:** 실무 수준의 인증/인가 시스템을 직접 구현한다.

| 작업 | 학습 포인트 |
|------|------------|
| bcrypt 해싱 + JWT 발급 | 비밀번호 보안, 토큰 기반 인증 원리 |
| Access Token (15분) + Refresh Token (7일) | 토큰 수명 전략, 자동 갱신 플로우 |
| Passport.js + Google/GitHub Strategy | OAuth 2.0 플로우, Strategy 패턴 |
| Custom Guard + Decorator | NestJS의 Guard/Decorator 활용 |
| 테스트 작성 | 인증 로직 단위테스트, API 통합테스트 |

**인증 플로우:**
```
[이메일 로그인]
Client → POST /auth/login (email, pw)
       ← { accessToken, refreshToken }
       → (15분 후) POST /auth/refresh (refreshToken)
       ← { newAccessToken }

[OAuth 로그인]
Client → GET /auth/google
       → Google 동의 화면
       → GET /auth/google/callback (code)
       ← Redirect with tokens (쿠키 또는 query)
```

**검증:**
- [ ] 회원가입: 이메일+비밀번호로 가입 → DB에 password_hash 저장 확인 (평문 아님)
- [ ] 로그인: 올바른 자격증명 → Access Token + Refresh Token 반환
- [ ] 토큰 갱신: Access Token 만료 후 → Refresh Token으로 새 Access Token 발급
- [ ] 토큰 검증 실패: 만료/변조된 토큰 → 401 응답
- [ ] OAuth: Google/GitHub 로그인 → 기존 이메일과 동일 시 계정 연동
- [ ] 로그아웃: Refresh Token DB에서 삭제 → 해당 토큰으로 갱신 시도 시 실패
- [ ] 테스트: `pnpm test --filter=api` → 인증 관련 테스트 전부 통과

### Phase 3: 핵심 기능 (Week 5-6)

**목표:** 메모 CRUD와 히트맵 집계를 구현한다.

| 작업 | 학습 포인트 |
|------|------------|
| 메모 CRUD (Service → Controller → DTO) | DTO 검증 (class-validator), 레이어 분리 |
| 커서 기반 페이지네이션 | offset vs cursor 페이지네이션 차이와 장단점 |
| 히트맵 집계 쿼리 | SQL GROUP BY + COUNT, 날짜 기반 집계 |
| Swagger 자동 생성 | @nestjs/swagger 데코레이터로 API 문서화 |
| Exception Filter + Interceptor | 전역 에러 처리, 응답 포맷 통일 |

**히트맵 집계 쿼리 (핵심):**
```sql
SELECT memo_date, COUNT(*) as count
FROM memo
WHERE user_id = $1
  AND memo_date BETWEEN '2026-01-01' AND '2026-12-31'
GROUP BY memo_date
ORDER BY memo_date;
```
→ `{ "2026-04-15": 3, "2026-04-14": 1, ... }` 형태로 반환

**검증:**
- [ ] Swagger UI에서 메모 생성/조회/수정/삭제 전부 동작
- [ ] 다른 유저의 메모에 접근 시도 → 403 응답
- [ ] 빈 제목, 미래 날짜 등 잘못된 입력 → 적절한 400 에러 메시지
- [ ] 메모 20개 이상 생성 후 → 커서 기반 페이지네이션 정상 동작
- [ ] `/heatmap?year=2026` → 메모 작성한 날짜에 올바른 count 반환
- [ ] 테스트 커버리지 80% 이상

### Phase 4: 프론트엔드 (Week 7-8)

**목표:** 웹과 모바일에서 동작하는 UI를 구현한다.

**웹 (Next.js):**
- App Router 기반 페이지 구성
- 인증 상태 관리 (쿠키 기반 또는 zustand/tanstack-query)
- 히트맵 컴포넌트: SVG 기반 그리드 직접 구현
- 메모 에디터: 기본 textarea → 추후 리치 에디터 확장 가능하도록

**모바일 (React Native + Expo):**
- Expo Router로 네비게이션 구성
- SecureStore로 토큰 저장
- 히트맵: react-native-svg로 구현
- 공유 타입/상수는 `packages/shared`에서 import

**주요 화면:**
1. 로그인/회원가입 화면
2. 메인 화면 (히트맵 + 오늘의 메모)
3. 메모 작성/수정 화면
4. 메모 목록/검색 화면
5. 날짜별 메모 상세 화면
6. 프로필/설정 화면

**검증:**
- [ ] 웹 E2E: 회원가입 → 로그인 → 메모 작성 → 히트맵에 잔디 반영 → 날짜 클릭 → 메모 목록
- [ ] 토큰 자동 갱신: 15분 이상 사용 시 자동 갱신
- [ ] 모바일 E2E: Expo Go에서 동일 시나리오 동작
- [ ] 반응형: 모바일/태블릿/데스크탑 레이아웃
- [ ] shared 패키지 타입 변경 시 웹+모바일 양쪽에서 타입 에러 감지

### Phase 5: DevOps & 배포 (Week 9-10)

**목표:** 컨테이너화부터 AWS 배포, CI/CD 자동화까지 경험한다.

| 작업 | 학습 포인트 |
|------|------------|
| Multi-stage Dockerfile | 이미지 최적화, 빌드 vs 런타임 분리 |
| GitHub Actions (lint → test → build → deploy) | CI/CD 파이프라인 설계 |
| AWS ECR + ECS Fargate | 컨테이너 오케스트레이션, 서버리스 컨테이너 |
| RDS PostgreSQL | 관리형 DB, 백업/복원 전략 |
| ALB + Route 53 | 로드밸런싱, 도메인/HTTPS 설정 |
| CloudWatch 로그 + 알람 | 운영 모니터링 기초 |

**검증:**
- [ ] `docker-compose up`으로 프로덕션과 동일한 환경 로컬 기동
- [ ] PR 생성 시 GitHub Actions에서 lint → test → build 자동 실행
- [ ] main 브랜치 push → ECR 이미지 빌드 → ECS 자동 배포
- [ ] 배포 중 기존 요청이 끊기지 않음 (rolling update)
- [ ] CloudWatch에서 API 에러율, 응답 시간 대시보드 확인
- [ ] 실제 도메인(HTTPS)에서 End-to-End 동작

## 포트폴리오: 기술 블로그 시리즈 (총 10편)

| # | Phase | 주제 |
|---|-------|------|
| 1 | 1 | 모노레포, 왜 Turborepo를 선택했나 |
| 2 | 1 | Docker Compose로 개발 환경 통일하기 |
| 3 | 2 | JWT 인증을 직접 구현하며 배운 것들 |
| 4 | 2 | OAuth 2.0 플로우를 직접 구현하며 이해한 것 |
| 5 | 3 | 메모 앱 DB 스키마 설계 과정 |
| 6 | 3 | offset vs cursor 페이지네이션, 직접 비교해보니 |
| 7 | 4 | GitHub 잔디를 SVG로 직접 그리기 |
| 8 | 4 | Next.js + React Native 모노레포에서 코드 공유하기 |
| 9 | 5 | GitHub Actions로 CI/CD 파이프라인 구축한 과정 |
| 10 | 5 | 개인 프로젝트를 AWS에 배포하며 배운 것들 |

**작성 원칙:** 문제 상황 → 시도한 방법들 → 최종 선택 이유 → 회고 순서. 삽질 과정도 솔직하게 기록.
