# MemoGrass - 프로젝트 계획서

## Context

와이스(WYYYES) 소프트웨어 엔지니어 인턴 지원용 포트폴리오 프로젝트.
윈도우+스마트폰에서 메모를 작성/확인/수정할 수 있는 크로스플랫폼 앱으로,
메모 활동을 GitHub 잔디(contribution heatmap) 스타일로 시각화한다.
채용공고 요구 기술(React, Node.js, TypeScript, Next.js, AWS, CI/CD)을 전부 활용하여
기술 적합성을 직접 증명하는 것이 목표.

---

## 아키텍처 개요

```
┌─────────────────────────────────────────────────────────┐
│                      Client (PWA)                       │
│          Next.js 14 App Router + TypeScript              │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │ Memo Editor  │  │ Heatmap View │  │ Dashboard     │  │
│  │ (React)      │  │ (React+SVG)  │  │ (React)       │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬────────┘  │
│         └─────────────┬───┴─────────────────┘           │
│                 React Query (TanStack)                   │
└────────────────────────┬────────────────────────────────┘
                         │ HTTPS (REST API)
┌────────────────────────┴────────────────────────────────┐
│              Server (Next.js API Routes)                 │
│                   Node.js Runtime                        │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ Auth      │  │ Memo CRUD    │  │ Heatmap Aggregation│ │
│  │ (NextAuth │  │ Controller   │  │ Service            │ │
│  │  Kakao/   │  │              │  │                    │ │
│  │  Naver/   │  │              │  │                    │ │
│  │  Apple)   │  │              │  │                    │ │
│  └─────┬────┘  └──────┬───────┘  └──────┬────────────┘  │
└────────┼───────────────┼────────────────┼───────────────┘
         │               │                │
┌────────┴───────────────┴────────────────┴───────────────┐
│                                                          │
│  Vercel (Next.js SSR 배포)                               │
│                                                          │
│  ┌──────────────────── AWS ────────────────────────────┐ │
│  │  ┌──────────────┐  ┌──────────┐  ┌──────────────┐  │ │
│  │  │ RDS          │  │ S3       │  │ CloudFront   │  │ │
│  │  │ (PostgreSQL) │  │ (파일)   │  │ (CDN)        │  │ │
│  │  └──────────────┘  └──────────┘  └──────────────┘  │ │
│  └─────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘

CI/CD: GitHub Actions → Lint/Test/Build → Vercel Deploy
```

---

## 기술 스택 (채용공고 매핑)

| 채용 요구        | 프로젝트 적용                              |
|-----------------|------------------------------------------|
| React           | Next.js 페이지/컴포넌트, Heatmap SVG 컴포넌트, shadcn/ui (Radix + Tailwind 기반) |
| Node.js         | Next.js API Routes (서버 런타임)           |
| TypeScript      | 전체 코드베이스 strict mode                 |
| Next.js         | App Router, SSR, Proxy, API Routes        |
| AWS             | RDS(PostgreSQL), S3(파일 저장), CloudFront(CDN) |
| CI/CD           | GitHub Actions (lint→test→build→deploy)   |

---

## 디렉토리 구조

```
memograss/
├── .github/
│   └── workflows/
│       ├── ci.yml              # PR: lint + test + build
│       └── deploy.yml          # main push: Vercel deploy
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx
│   │   ├── page.tsx            # Landing / Dashboard
│   │   ├── login/page.tsx
│   │   ├── memo/
│   │   │   ├── page.tsx        # 메모 목록
│   │   │   ├── [id]/page.tsx   # 메모 상세/편집
│   │   │   └── new/page.tsx    # 새 메모 작성
│   │   └── heatmap/page.tsx    # 잔디 히트맵 전체보기
│   ├── components/
│   │   ├── ui/                 # shadcn/ui 컴포넌트 (button, input, textarea, label, card, dialog, dropdown-menu, tooltip 등)
│   │   ├── memo/
│   │   │   ├── MemoEditor.tsx      # 리치 텍스트 에디터
│   │   │   ├── MemoCard.tsx        # 목록용 카드
│   │   │   └── MemoSearchBar.tsx   # 검색/필터
│   │   └── heatmap/
│   │       ├── HeatmapGrid.tsx     # SVG 히트맵 (핵심 컴포넌트)
│   │       ├── HeatmapCell.tsx     # 개별 셀
│   │       ├── HeatmapTooltip.tsx  # 날짜+횟수 툴팁 (shadcn Tooltip)
│   │       └── HeatmapLegend.tsx   # 색상 범례
│   ├── lib/
│   │   ├── db.ts               # Prisma client
│   │   ├── auth.ts             # NextAuth config (Kakao/Naver/Apple)
│   │   ├── utils.ts            # shadcn cn() 유틸
│   │   └── s3.ts               # S3 upload helper
│   ├── api/                    # API Route Handlers
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── memos/
│   │   │   ├── route.ts        # GET (list), POST (create)
│   │   │   └── [id]/route.ts   # GET, PUT, DELETE
│   │   └── heatmap/
│   │       └── route.ts        # GET (aggregated data)
│   ├── hooks/
│   │   ├── useMemos.ts         # React Query hooks
│   │   └── useHeatmap.ts
│   └── types/
│       ├── memo.ts
│       └── heatmap.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── public/
│   ├── manifest.json           # PWA manifest
│   └── icons/
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── vitest.config.ts
```

---

## DB 스키마

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  image     String?
  memos     Memo[]
  createdAt DateTime @default(now())
}

model Memo {
  id        String   @id @default(cuid())
  title     String
  content   String   @db.Text
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  tags      Tag[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Tag {
  id    String @id @default(cuid())
  name  String @unique
  memos Memo[]
}
```

---

## 구현 단계 (4주 스프린트)

### Week 1: 기반 구축

**1. 프로젝트 초기화**
- `npx create-next-app@latest memograss --typescript --tailwind --app --src-dir`
- ESLint + Prettier 설정, `tsconfig.json` strict mode
- Prisma 초기화 + PostgreSQL 스키마 정의

**2. 인증 구현**
- NextAuth.js + 카카오/네이버/Apple 소셜 로그인
- 각 OAuth provider 직접 연동
- Proxy로 보호 라우트 설정 (`src/proxy.ts` — Next.js 16부터 Middleware가 Proxy로 개명됨. `src/app/` 구조에선 proxy도 `src/` 안에 있어야 인식됨)

**3. UI 기반 구축 (shadcn/ui)**
- `npx shadcn@latest init -d -f` — Next.js + base-nova preset + neutral baseColor + Lucide 아이콘
- 초기 컴포넌트: button, input, textarea, label, card, dialog, dropdown-menu, tooltip
- `TooltipProvider`를 `src/app/providers.tsx`에 추가 (히트맵 셀 툴팁 기반)
- Radix UI 접근성(키보드/스크린리더) 기본 제공 → 일본 서비스 대응 유리

### Week 2: 핵심 기능

**4. Memo CRUD API**
- `src/api/memos/route.ts`: 목록 조회(페이지네이션, 검색), 생성
- `src/api/memos/[id]/route.ts`: 상세, 수정, 삭제
- Zod로 request body validation
- React Query mutation/query hooks

**5. Memo UI**
- `MemoEditor.tsx`: Tiptap 기반 리치 텍스트 에디터 (마크다운 지원), shadcn `Textarea`/`Button` 활용
- `MemoCard.tsx`: shadcn `Card` 기반 목록 카드 (제목, 미리보기, 날짜, 태그)
- 메모 액션 메뉴: shadcn `DropdownMenu` (수정/삭제)
- 삭제 확인: shadcn `Dialog`
- 반응형 레이아웃: 모바일/데스크탑 대응

**6. Heatmap API**
- `src/api/heatmap/route.ts`: 날짜별 메모 수 집계
  ```sql
  SELECT DATE(created_at) as date, COUNT(*) as count
  FROM memos WHERE user_id = ? AND created_at >= ?
  GROUP BY DATE(created_at)
  ```

### Week 3: 히트맵 + PWA

**7. HeatmapGrid 컴포넌트 (핵심 차별점)**
- SVG 기반 53주 x 7일 그리드 렌더링
- 색상 단계: 0(#ebedf0) → 1(#9be9a8) → 2(#40c463) → 3(#30a14e) → 4(#216e39)
- 툴팁: shadcn `Tooltip` — 날짜 + "N개의 메모 작성"
- 반응형: 모바일에서 가로 스크롤 또는 최근 6개월 표시

**8. PWA 설정**
- `next-pwa` 또는 `@ducanh2912/next-pwa` 패키지
- `manifest.json`: 앱 이름, 아이콘, theme_color
- Service Worker: 오프라인 캐싱 (최근 메모 로컬 저장)
- 크로스플랫폼 달성: Windows(브라우저/PWA 설치) + 스마트폰(PWA 설치)

### Week 4: AWS 배포 + CI/CD + 마무리

**9. 배포 + AWS 인프라**
- Vercel (Next.js SSR 배포)
- AWS RDS PostgreSQL (Free Tier: db.t3.micro)
- AWS S3 버킷 (첨부파일/이미지 저장)
- AWS CloudFront (S3 앞단 CDN, 글로벌 배포)

**10. GitHub Actions CI/CD**

`.github/workflows/ci.yml`:
```yaml
name: CI
on: [pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run test
      - run: npm run build
```

`.github/workflows/deploy.yml`:
```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci && npm run build
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

**11. 테스트**
- Vitest + React Testing Library
- 핵심 테스트: HeatmapGrid 렌더링, Memo CRUD API, 인증 플로우
- E2E: Playwright (로그인 → 메모 작성 → 히트맵 반영 확인)

---

## 검증 방법

1. **로컬 개발**: `npm run dev` → 메모 CRUD + 히트맵 동작 확인
2. **타입 체크**: `npx tsc --noEmit` 에러 0건
3. **린트**: `npm run lint` 통과
4. **테스트**: `npm run test` 전체 통과
5. **빌드**: `npm run build` 성공
6. **PWA**: Chrome DevTools > Application > Manifest/Service Worker 확인
7. **크로스플랫폼**: 데스크탑 브라우저 + 모바일 브라우저에서 PWA 설치 테스트
8. **CI/CD**: PR 생성 시 CI 파이프라인 자동 실행 + main 머지 시 자동 배포
9. **배포 확인**: Vercel 배포 URL에서 전체 플로우 동작 확인

---

## 기술 블로그 시리즈 계획

### 한국어 블로그 (개인 블로그 / velog)

채용 우대사항과 매칭하여, 프로젝트 개발 과정을 기술 블로그로 연재.

| #  | 제목 | 핵심 키워드 | 채용 매칭 |
|----|------|-----------|----------|
| 1  | **Next.js 14 App Router로 풀스택 메모 앱 시작하기** — 프로젝트 구조, App Router vs Pages Router, Server/Client Component 구분 | Next.js, React, TypeScript | Next.js |
| 2  | **TypeScript Strict Mode 실전기** — strict 설정별 효과, Zod와 결합한 런타임+컴파일타임 타입 안전성, Prisma 타입 자동생성 활용 | TypeScript | TypeScript |
| 3  | **NextAuth.js로 카카오/네이버/Apple 소셜 로그인 구현하기** — 복수 OAuth provider 통합, JWT 세션 전략, Proxy 보호 라우트 | Next.js, OAuth | Next.js |
| 4  | **React로 GitHub 잔디 히트맵 만들기** — SVG 그리드 렌더링, 색상 스케일 알고리즘, 반응형 처리, 성능 최적화(memo, useMemo) | React | React |
| 5  | **Next.js API Routes + Prisma로 REST API 설계** — Route Handler 패턴, Prisma ORM, 에러 핸들링, 페이지네이션 | Node.js, Next.js | Node.js |
| 6  | **PWA로 크로스플랫폼 달성하기** — manifest.json, Service Worker, 오프라인 캐싱 전략, 설치 프롬프트 | React, Next.js | React |
| 7  | **AWS S3 + CloudFront로 파일 스토리지 구축하기** — S3 presigned URL 업로드, CloudFront CDN 구성, RDS PostgreSQL 운영 | AWS | AWS |
| 8  | **GitHub Actions로 CI/CD 파이프라인 구축** — PR 자동 체크(lint/test/build), main 브랜치 자동 배포, 캐싱으로 빌드 시간 단축 | CI/CD | CI/CD |

### 일본어 블로그 (Zenn)

동일 프로젝트를 일본어로 Zenn에 연재. 일본 개발자 커뮤니티 타겟.
단순 번역이 아닌, 일본 개발 문화/관습에 맞게 재구성.

| #  | タイトル | 核心キーワード | 採用マッチ |
|----|---------|-------------|----------|
| 1  | **Next.js 14 App Routerでフルスタックメモアプリを作る** — プロジェクト構成、App Router vs Pages Router、SC/CC使い分け | Next.js, React, TypeScript | Next.js |
| 2  | **TypeScript Strict Modeを実務で使いこなす** — strict設定の効果、Zodとの併用、Prisma型自動生成の活用 | TypeScript | TypeScript |
| 3  | **NextAuth.jsでカカオ/Naver/Apple認証を実装する** — 複数OAuthプロバイダー統合、JWTセッション管理、Proxy保護 | Next.js, OAuth | Next.js |
| 4  | **ReactでGitHub風コントリビューションヒートマップを実装する** — SVGグリッド描画、カラースケール、レスポンシブ対応、パフォーマンス最適化 | React | React |
| 5  | **Next.js Route Handlers + PrismaでREST API設計** — ルートハンドラーパターン、ORM活用、ページネーション実装 | Node.js, Next.js | Node.js |
| 6  | **PWAでクロスプラットフォーム対応する方法** — マニフェスト設定、Service Worker、オフラインキャッシュ戦略 | React, Next.js | React |
| 7  | **AWS S3 + CloudFrontでファイルストレージを構築する** — S3 presigned URLアップロード、CloudFront CDN構成、RDS PostgreSQL運用 | AWS | AWS |
| 8  | **GitHub ActionsでCI/CDパイプラインを構築する** — PR自動チェック、自動デプロイ、キャッシュによるビルド高速化 | CI/CD | CI/CD |

### 블로그 연재 전략

- **발행 순서**: 프로젝트 진행 순서와 동일하게 (1→8 순차 발행)
- **발행 주기**: 주 2회 (한국어 월, 일본어 목)
- **한국어↔일본어 차이점**:
  - 한국어: 실전 경험 중심, "~해봤습니다" 톤, 코드 주석 한국어
  - 일본어: 체계적 설명 중심, "です/ます" 톤, Zenn의 Book/Article 형식 활용
- **SEO 전략**: 각 글에 채용공고 키워드(React, Next.js, AWS, CI/CD, TypeScript) 자연스럽게 포함
- **상호 링크**: 한국어 글 하단에 일본어 Zenn 링크, 일본어 글에 GitHub 레포 링크

---

## 구현 시작 순서

1. ~~`npx create-next-app` + ESLint/Prettier/Tailwind 설정~~ ✅ (2026-04-16)
2. ~~Prisma 스키마 + 로컬 PostgreSQL (Docker)~~ ✅ (2026-04-16)
3. ~~NextAuth 카카오 인증 + Proxy 보호 라우트~~ ✅ (2026-04-21) — 네이버/Apple은 선택적 확장
4. ~~shadcn/ui 도입 (base-nova + neutral + Lucide, 초기 8개 컴포넌트)~~ ✅ (2026-04-21)
5. Memo CRUD API + UI ← **다음 작업**
6. HeatmapGrid 컴포넌트
7. PWA 설정
8. Vitest + Playwright 테스트
9. GitHub Actions CI/CD
10. Vercel 배포 + AWS RDS/S3/CloudFront 연동

### 참고사항
- Docker PostgreSQL 포트: 5433 (로컬 PostgreSQL이 5432 점유 중이라 변경)
- Next.js 16부터 `middleware.ts` → `proxy.ts`로 파일명 개명됨 (기능은 동일). `src/app/` 구조라면 `src/proxy.ts`에 두어야 함 (루트에 두면 조용히 인식 안 됨)
- shadcn/ui 추가 컴포넌트 설치: `npx shadcn@latest add <name>` — React 19 peer dep 충돌은 CLI가 자동 처리
- Node 22.12.0 사용 중. `@inquirer/*` 패키지 일부가 22.13+ 요구하지만 실행엔 지장 없음 (추후 22.13+로 업그레이드 권장)
