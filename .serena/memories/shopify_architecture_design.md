# Shopify 앱 아키텍처 설계

## 프로젝트 구조

### 디렉토리 계층
```
shopify-app/
├── web/app/
│   ├── routes/         # 페이지 라우트 (최대 600줄)
│   ├── components/     # UI 컴포넌트
│   ├── hooks/          # 커스텀 훅
│   ├── api/            # GraphQL 클라이언트
│   ├── utils/          # 유틸리티
│   ├── types/          # TypeScript 타입
│   └── context/        # 상태 관리
└── extensions/webhook-handlers/  # GDPR 웹훅 (필수)
```

### 파일 규칙
- 최대 600줄/파일 (CLAUDE.md)
- 단일 책임 원칙
- 도메인별 분리 (products/, orders/, customers/)

## 계층 아키텍처

```
UI Layer (Polaris)
  ↓
Hook Layer (Data Fetching)
  ↓
API Layer (GraphQL Client)
  ↓
Context Layer (Global State)
  ↓
Utils Layer (Helpers)
```

## 상태 관리

### React Context API
- AuthContext: user, accessToken, scopes
- AppContext: currentStore, settings, locale
- ToastContext: toasts, addToast, removeToast

### Redux (선택적)
- 복잡한 전역 상태 (10개 이상)
- 타임 트래블 디버깅

## API 계층

### GraphQL 클라이언트
```typescript
// api/client.ts
import { createAdminApiClient } from '@shopify/admin-api-client';

const client = createAdminApiClient({
  storeDomain: process.env.SHOPIFY_STORE_DOMAIN!,
  apiVersion: '2024-01',
  accessToken: process.env.SHOPIFY_ACCESS_TOKEN!,
});
```

### 쿼리 패턴
- api/queries/products.ts: GET_PRODUCTS, GET_PRODUCT_BY_ID
- api/queries/orders.ts: GET_ORDERS, GET_ORDER_BY_ID
- api/queries/customers.ts: GET_CUSTOMERS

### 뮤테이션 패턴
- api/mutations/updateProduct.ts: UPDATE_PRODUCT
- api/mutations/createOrder.ts: CREATE_ORDER

## 웹훅 처리 (GDPR 필수)

### 필수 웹훅 3개
1. POST /webhooks/customers/redact
   - HMAC 검증 → 고객 데이터 삭제 → 200 응답
2. POST /webhooks/shop/redact
   - HMAC 검증 → 스토어 데이터 삭제 → 200 응답
3. POST /webhooks/customers/data_request
   - HMAC 검증 → 고객 데이터 수집 → 이메일 발송 → 200 응답

### HMAC 검증
```typescript
const hash = crypto
  .createHmac('sha256', process.env.SHOPIFY_API_SECRET!)
  .update(body, 'utf8')
  .digest('base64');
```

## 에러 처리

### AppError 인터페이스
```typescript
interface AppError {
  code: string;
  message: string;
  statusCode: number;
  context?: Record<string, any>;
}
```

### 계층별 처리
- API Layer: GraphQL 에러 → AppError 변환
- Hook Layer: 에러 상태 관리 & 재시도 (최대 3회)
- UI Layer: 사용자 친화적 메시지 (Banner)

## 환경 변수

### .env 필수 변수
```
SHOPIFY_API_KEY=
SHOPIFY_API_SECRET=
SHOPIFY_API_VERSION=2024-01
SHOPIFY_STORE_DOMAIN=
SHOP_ACCESS_TOKEN=
SHOPIFY_WEBHOOK_SECRET=
APP_URL=
```

### 보안 원칙
- .env 파일 git 무시
- 서버사이드에서만 접근
- 클라이언트 노출 금지

## 성능 목표

- Lighthouse: 70+ (필수)
- API 응답: 95% < 500ms
- 초기 로드: < 2초
- 번들 사이즈: < 200KB (gzip)

## 보안 요구사항

- HTTPS 통신
- HMAC 검증 (웹훅)
- Rate Limiting (2 req/s)
- 환경 변수 보안

## 모듈 명세 예시

### ProductCard
- Purpose: 제품 카드 UI
- Inputs: product (Product)
- Outputs: JSX.Element
- Dependencies: @shopify/polaris, utils/formatting.ts

### useProducts
- Purpose: 제품 목록 조회
- Inputs: first (number), query (string)
- Outputs: { products, loading, error, refetch }
- Dependencies: api/client.ts, api/queries/products.ts

## 기술 스택

- React Router v7
- Polaris Web Components
- GraphQL Admin API
- TypeScript
- Vite

## 성공 기준

✅ 디렉토리 구조 정의
✅ 계층 아키텍처 설계
✅ 상태 관리 전략
✅ API 계층 설계
✅ 웹훅 처리 명세
✅ 에러 처리 전략
✅ 환경 변수 관리
