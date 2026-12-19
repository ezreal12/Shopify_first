# Shopify First - 프리미엄 Shopify 앱 개발 프로젝트

> 🚀 Shopify App Store 출시를 목표로 하는 현대적 Shopify 앱 개발 프로젝트

## 📋 프로젝트 개요

**Shopify_first**는 Shopify Admin API와 GraphQL을 활용하여 구축한 엔터프라이즈급 앱입니다. GDPR 규정을 완벽하게 준수하며, 모던 웹 개발 기술 스택을 사용합니다.

### 🎯 주요 목표
- ✅ Shopify App Store 심사 통과
- ✅ GDPR 규정 완벽 준수 (3가지 Webhook 구현)
- ✅ Lighthouse 점수 70점 이상
- ✅ 사용자 친화적인 UI (Shopify Polaris 컴포넌트)
- ✅ 확장 가능한 아키텍처

---

## 🛠️ 기술 스택

### 핵심 프레임워크
| 기술 | 버전 | 용도 |
|------|------|------|
| **React** | 18.2+ | UI 라이브러리 |
| **Remix** | 2.8+ | 메타 프레임워크 (라우팅, SSR) |
| **TypeScript** | 5.2+ | 타입 안정성 |
| **Shopify Polaris** | 13.9+ | UI 컴포넌트 라이브러리 |
| **GraphQL** | 16.8+ | Shopify Admin API 클라이언트 |

### 개발 도구
- **Vite** - 초고속 번들러 (HMR 지원)
- **Tailwind CSS** - 유틸리티 CSS 프레임워크
- **TypeScript** - 정적 타입 검사
- **ESLint + Prettier** - 코드 품질 관리
- **Vitest** - 유닛 테스트 프레임워크

### Node.js 요구사항
```
Node.js: ≥ 18.0.0
npm: ≥ 9.0.0
```

---

## 🚀 빠른 시작

### 1️⃣ 사전 준비

```bash
# Node.js 버전 확인
node -v    # v18.0.0 이상 필요
npm -v     # v9.0.0 이상 필요

# Shopify Partner 계정 생성
# https://partners.shopify.com
```

### 2️⃣ 프로젝트 설치

```bash
# 저장소 클론
git clone <repository-url>
cd Shopify_first

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env.local
# .env.local 파일을 수정하여 Shopify API 키 입력
```

### 3️⃣ 개발 서버 실행

```bash
# 개발 서버 시작 (HMR 활성화)
npm run dev

# 브라우저에서 접속
# http://localhost:3000
```

### 4️⃣ 빌드 및 배포

```bash
# TypeScript 타입 검사
npm run type-check

# 코드 품질 검사
npm run lint

# 포맷팅
npm run format

# 프로덕션 빌드
npm run build

# 빌드 결과 미리보기
npm run preview
```

---

## 📁 프로젝트 구조

### 디렉토리 레이아웃

```
Shopify_first/
├── web/                            # 메인 웹 애플리케이션 (Remix + React)
│   ├── app/
│   │   ├── api/                    # GraphQL API 레이어
│   │   │   ├── client.ts           # GraphQL 싱글톤 클라이언트
│   │   │   ├── queries/            # GraphQL 쿼리 정의
│   │   │   └── mutations/          # GraphQL 뮤테이션 정의
│   │   ├── context/                # React Context (전역 상태)
│   │   │   ├── AuthContext.tsx     # 인증 상태
│   │   │   └── AppContext.tsx      # 앱 전역 상태
│   │   ├── hooks/                  # 커스텀 React 훅
│   │   │   └── useGraphQL.ts       # GraphQL 데이터 페칭 훅
│   │   ├── routes/                 # Remix 라우트 (페이지)
│   │   │   ├── _index.tsx          # 대시보드 홈
│   │   │   ├── products._index.tsx # 제품 관리
│   │   │   ├── orders._index.tsx   # 주문 관리
│   │   │   └── settings.tsx        # 앱 설정
│   │   ├── components/             # React UI 컴포넌트
│   │   │   ├── Layout.tsx          # 메인 레이아웃
│   │   │   ├── products/           # 제품 관련 컴포넌트
│   │   │   ├── orders/             # 주문 관련 컴포넌트
│   │   │   └── shared/             # 공유 컴포넌트
│   │   └── styles/
│   │       └── globals.css         # 전역 스타일
│   ├── public/                     # 정적 자산
│   ├── vite.config.ts              # Vite 설정
│   └── tsconfig.json               # TypeScript 설정
│
├── extensions/                     # Shopify 앱 확장
│   └── webhook-handlers/           # GDPR 웹훅 처리
│       ├── customers-redact.ts     # 고객 데이터 삭제
│       ├── customers-data-request.ts # 고객 데이터 요청
│       ├── shop-redact.ts          # 앱 제거 시 처리
│       └── utils/                  # 유틸리티 함수
│
├── docs/                           # 프로젝트 문서
│   └── REPORTS/                    # 분석 & 설계 보고서
│
├── .env.example                    # 환경 변수 예시
├── .gitignore                      # Git 무시 파일
├── CLAUDE.md                       # Claude Code 개발 규칙
├── SETUP.md                        # 상세 개발 환경 설정 가이드
├── package.json                    # npm 패키지 설정
├── remix.config.js                 # Remix 설정
├── tailwind.config.js              # Tailwind CSS 설정
├── shopify.app.toml                # Shopify 앱 메타데이터
└── README.md                       # 이 파일
```

### 계층형 아키텍처

```
┌─────────────────────────────────────┐
│        Routes (페이지 라우팅)        │
│  _index.tsx, products, orders, ... │
└──────────────────┬──────────────────┘
                   │
┌──────────────────▼──────────────────┐
│      Components (UI 컴포넌트)        │
│  Layout, ProductCard, OrderRow, ... │
└──────────────────┬──────────────────┘
                   │
┌──────────────────▼──────────────────┐
│      Hooks & Context (상태 관리)     │
│  useGraphQL, AuthContext, AppContext│
└──────────────────┬──────────────────┘
                   │
┌──────────────────▼──────────────────┐
│        API Layer (GraphQL)           │
│  client.ts, queries, mutations      │
└──────────────────┬──────────────────┘
                   │
┌──────────────────▼──────────────────┐
│    Shopify GraphQL Admin API        │
│  Products, Orders, Customers, ...  │
└─────────────────────────────────────┘
```

---

## 📚 주요 개발 명령어

### 개발
```bash
npm run dev           # 개발 서버 시작 (HMR 활성화)
npm run dev:remix     # Remix 개발 모드
npm run dev:shopify   # Shopify CLI 개발 모드
```

### 검증
```bash
npm run type-check    # TypeScript 타입 검사
npm run lint          # ESLint 코드 품질 검사
npm run format        # Prettier 코드 포맷팅
```

### 빌드
```bash
npm run build         # 프로덕션 빌드
npm run build:remix   # Remix 빌드
npm run preview       # 빌드 결과 미리보기
```

### 테스트
```bash
npm run test          # Vitest 유닛 테스트 실행
npm run test:ui       # Vitest UI 테스트 뷰어
```

### Shopify CLI
```bash
npm run shopify       # Shopify CLI 명령어
```

---

## 🔐 환경 변수 설정

`.env.example` 파일을 참고하여 `.env.local` 파일을 생성합니다:

```bash
cp .env.example .env.local
```

### 필수 환경 변수

| 변수 | 설명 | 예시 |
|------|------|------|
| `SHOPIFY_API_KEY` | Shopify Partner API 키 | `7c1234567890abcdef1234` |
| `SHOPIFY_API_SECRET` | Shopify Partner API 시크릿 | `your_api_secret_here` |
| `SHOPIFY_ADMIN_API_ACCESS_TOKEN` | Shopify Admin API 액세스 토큰 | `your_access_token_here` |
| `SHOPIFY_ADMIN_API_VERSION` | Shopify Admin API 버전 | `2025-01` |
| `SESSION_SECRET` | 세션 암호화 키 | `your-random-secret` |

더 자세한 내용은 `.env.example` 파일을 참고하세요.

---

## 🎯 프로젝트 진행 상황

### Phase 2 MVP 구현 진행률: **33.3%** (2/6 완료)

| 모듈 | 상태 | 목표 |
|------|------|------|
| 1. API Layer | ✅ 완료 | GraphQL 클라이언트 및 쿼리/뮤테이션 |
| 2. State Management | ⏳ 진행 중 | React Context 기반 상태 관리 |
| 3. UI Components | ⏳ 진행 중 | Polaris 기반 재사용 컴포넌트 |
| 4. Pages/Routes | ⏳ 진행 중 | Remix 기반 페이지 라우팅 |
| 5. GDPR Webhooks | ⏳ 진행 중 | 고객 데이터 관리 준수 |
| 6. Testing | ⏳ 진행 중 | 단위 테스트, 통합 테스트 |

자세한 내용은 `IMPLEMENTATION_STATUS.md` 파일을 참고하세요.

---

## 📖 추가 문서

| 문서 | 설명 |
|------|------|
| [`SETUP.md`](./SETUP.md) | 상세 개발 환경 설정 가이드 |
| [`CLAUDE.md`](./CLAUDE.md) | Claude Code 개발 규칙 및 필수 프로세스 |
| [`MVP_MODULE_DESIGN.md`](./MVP_MODULE_DESIGN.md) | Phase 2 MVP 모듈 설계 |
| [`IMPLEMENTATION_STATUS.md`](./IMPLEMENTATION_STATUS.md) | Phase 2 MVP 구현 진행 상황 |
| [`docs/REPORTS/`](./docs/REPORTS/) | 프로젝트 분석 및 설계 보고서 |

---

## 🔗 유용한 링크

### Shopify 공식 문서
- [Shopify CLI 문서](https://shopify.dev/docs/api/shopify-cli)
- [GraphQL Admin API](https://shopify.dev/docs/api/admin-graphql)
- [Shopify Polaris 디자인 시스템](https://polaris.shopify.com/)
- [App Store 요구사항](https://shopify.dev/docs/apps/store/requirements)

### 개발 도구
- [Remix 공식 문서](https://remix.run/docs)
- [React 공식 문서](https://react.dev/)
- [TypeScript 문서](https://www.typescriptlang.org/docs/)
- [Tailwind CSS 문서](https://tailwindcss.com/docs)
- [Vite 공식 문서](https://vitejs.dev/)

---

## 💡 개발 팁

### 1. Hot Module Replacement (HMR)
개발 중 코드를 수정하면 자동으로 브라우저에 반영됩니다:
```bash
npm run dev
# 코드 수정 후 저장하면 자동 새로고침
```

### 2. TypeScript 타입 검사
실시간 타입 검사를 위해 VSCode에서 TypeScript 확장을 사용하세요:
```bash
npm run type-check    # CLI에서 검사
```

### 3. Shopify Admin에서 테스트
개발 중 Shopify Admin에서 앱을 테스트할 수 있습니다:
```bash
npm run dev
# https://admin.shopify.com에 로그인
# 개발 스토어의 앱 섹션에서 확인
```

### 4. GraphQL 쿼리 디버깅
Shopify GraphQL Admin API는 다음 주소에서 테스트할 수 있습니다:
```
https://shopify.dev/tools/graphiql-admin-api
```

---

## 🚨 트러블슈팅

### `npm run dev` 실행 안 됨
```bash
# 의존성 재설치
rm -rf node_modules package-lock.json
npm install

# Node.js 버전 확인
node -v  # 18.0.0 이상인지 확인
```

### GraphQL API 에러
```bash
# .env.local 파일에 올바른 토큰이 있는지 확인
cat .env.local | grep SHOPIFY_ADMIN_API

# Shopify Partner Dashboard에서 토큰 재발급
# https://partners.shopify.com
```

### 포트 3000 이미 사용 중
```bash
# 다른 포트로 실행
npm run dev -- --port 3001
```

---

## 🤝 기여하기

이 프로젝트는 CLAUDE.md의 개발 규칙을 따릅니다:

1. **코드 리뷰 필수** - 모든 변경사항은 코드 리뷰를 거칩니다
2. **테스트 작성** - 새로운 기능에는 테스트 코드를 작성합니다
3. **문서 업데이트** - 기능 변경 시 관련 문서를 업데이트합니다
4. **커밋 메시지** - 명확한 커밋 메시지를 작성합니다

---

## 📄 라이선스

[라이선스 정보 추가 예정]

---

## 📞 연락처 및 지원

- **프로젝트 관리자**: [이름/이메일]
- **버그 리포트**: GitHub Issues
- **기능 요청**: GitHub Discussions

---

**Last Updated**: 2025-11-23
**Shopify API Version**: 2025-01
**Node.js 최소 버전**: 18.0.0
