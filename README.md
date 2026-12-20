# Shopify_first

Shopify Remix 앱으로, GraphQL Admin API 연동과 GDPR 웹훅 처리를 포함한 Shopify 앱 개발 프로젝트입니다.

Last updated: 2026-12-20

## 주요 기능 및 용도

- **Shopify Admin API 연동**: `graphql-request` 기반 GraphQL 클라이언트와 products / orders / customers 쿼리·뮤테이션 (`web/app/api/`)
- **Remix + React UI**: 제품, 주문, 설정 화면과 Polaris 기반 컴포넌트 (`web/app/routes/`, `web/app/components/`)
- **상태 관리**: React Context 기반 `AuthContext`, `AppContext`와 `useGraphQL` 훅 (`web/app/context/`, `web/app/hooks/`)
- **GDPR 웹훅 핸들러**: `customers/redact`, `customers/data_request`, `shop/redact` 처리 (`extensions/webhook-handlers/`)
- **Shopify 앱 설정**: 스코프, 웹훅, API 버전(`2025-01`) 정의 (`shopify.app.toml`)

## 기술 스택

- React 18, Remix 2, TypeScript 5
- Shopify Polaris 13, GraphQL 16 (`graphql-request`)
- Vite, Tailwind CSS, ESLint, Prettier, Vitest

## 요구사항

- Node.js `>=18.0.0`
- npm `>=9.0.0`
- Shopify Partner 계정 및 개발 스토어 (Shopify CLI 사용 시)

## 사용법

```bash
# 의존성 설치
npm install

# 환경 변수 설정 (.env.example 참고)
cp .env.example .env.local

# 개발 서버 실행
npm run dev
```

주요 스크립트 (`package.json` 기준):

| 명령어 | 설명 |
|---|---|
| `npm run dev` | Vite 개발 서버 실행 (`vite`) |
| `npm run dev:remix` | Remix 개발 모드 (`remix vite:dev`) |
| `npm run dev:shopify` | Shopify CLI 개발 모드 (`shopify app dev`) |
| `npm run build` | 프로덕션 빌드 (`vite build`) |
| `npm run build:remix` | Remix 빌드 (`remix vite:build`) |
| `npm run preview` | 빌드 결과 미리보기 (`vite preview`) |
| `npm run type-check` | TypeScript 타입 검사 (`tsc`) |
| `npm run lint` | ESLint 검사 (`eslint --max-warnings=0`) |
| `npm run format` | Prettier 포맷 (`prettier --write .`) |
| `npm run test` | Vitest 실행 (`vitest`) |
| `npm run test:ui` | Vitest UI 실행 (`vitest --ui`) |
| `npm run shopify` | Shopify CLI (`shopify`) |

### 환경 변수

`.env.example`에 정의된 변수는 다음과 같습니다.

- Shopify 앱: `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`
- Admin API: `SHOPIFY_ADMIN_API_ACCESS_TOKEN`, `SHOPIFY_ADMIN_API_VERSION` (기본 예시 `2025-01`)
- 데이터베이스/세션: `DATABASE_URL`, `SESSION_SECRET`
- GDPR 웹훅: `GDPR_WEBHOOK_SECRET`
- 이메일: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`
- 기능 플래그/개발: `ENABLE_GDPR_WEBHOOKS`, `ENABLE_LOGGING`, `NODE_ENV`, `LOG_LEVEL`

실제 키와 시크릿은 커밋하지 않습니다.

## 저장소 구조

```text
Shopify_first/
├── web/
│   └── app/
│       ├── api/                  # GraphQL client, queries, mutations
│       ├── components/           # Layout, products, orders, shared 컴포넌트
│       ├── context/              # AuthContext, AppContext
│       ├── hooks/                # useGraphQL
│       ├── routes/               # _index, products, orders, settings
│       ├── styles/               # globals.css
│       ├── main.tsx
│       └── root.tsx
├── extensions/
│   └── webhook-handlers/         # GDPR 웹훅 핸들러 및 유틸리티
├── docs/
│   └── REPORTS/                  # 분석·설계 보고서
├── .claude/                      # 프로젝트 에이전트/커맨드/도구 정의
├── .env.example                  # 환경 변수 예시
├── shopify.app.toml              # Shopify 앱 메타데이터, 스코프, 웹훅
├── package.json
├── remix.config.js
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── CLAUDE.md                     # 개발 규칙 문서
├── SETUP.md                      # 상세 설정 가이드
├── MVP_MODULE_DESIGN.md          # MVP 모듈 설계
└── IMPLEMENTATION_STATUS.md      # 구현 현황 문서
```

## 주의사항

- `shopify.app.toml`의 웹훅 URL(`https://your-app-url.com/...`)과 `.env.example` 값은 플레이스홀더이므로 실제 앱 URL·키로 교체해야 합니다.
- `SHOPIFY_ADMIN_API_VERSION`과 `shopify.app.toml`의 `api_version`은 `2025-01`로 설정되어 있습니다.
- 웹훅 서명 검증 및 HMAC 유틸리티는 `extensions/webhook-handlers/utils/`에 있습니다.
- `IMPLEMENTATION_STATUS.md`와 각 문서는 작성 시점 기준이므로 최신 코드 상태와 다를 수 있습니다.
- 라이선스 파일은 저장소에 포함되어 있지 않습니다.
