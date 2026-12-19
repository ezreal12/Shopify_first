# Shopify API Layer 구현 완료

**완료 일시**: 2025-11-11 22:40 UTC
**담당**: modular-builder #1
**위치**: `web/app/api/`

## 구현 개요

API Layer 모듈이 성공적으로 구현되었습니다. Shopify GraphQL Admin API와의 통신을 전담하는 계층으로, 강타입 TypeScript 기반으로 작성되었습니다.

## 구현된 파일 (6개, 총 566줄)

### 1. client.ts (214줄)
**경로**: `web/app/api/client.ts`

**핵심 기능**:
- GraphQL 클라이언트 싱글톤 패턴
- `query<T>()` 함수: GraphQL 쿼리 실행
- `mutate<T>()` 함수: GraphQL 뮤테이션 실행
- 재시도 로직: 최대 3회, exponential backoff (1s, 2s, 4s)
- 타임아웃: 기본 5초, 커스터마이징 가능
- 에러 처리: GraphQL errors → AppError 변환

**AppError 인터페이스**:
```typescript
interface AppError {
  code: 'GRAPHQL_ERROR' | 'NETWORK_ERROR' | 'TIMEOUT_ERROR' | 'UNKNOWN_ERROR';
  message: string;
  statusCode: number;
  context?: Record<string, any>;
}
```

**주요 함수**:
- `createGraphQLClient(accessToken, shop, apiVersion)`: 클라이언트 생성
- `getGraphQLClient()`: 싱글톤 인스턴스 반환
- `updateAccessToken(newToken)`: 토큰 업데이트
- `updateShop(shop, apiVersion)`: 스토어 변경

**특징**:
- TypeScript generics로 강타입 지원
- AbortController로 타임아웃 구현
- GRAPHQL_ERROR는 재시도 안 함 (즉시 throw)
- NETWORK_ERROR, TIMEOUT_ERROR는 재시도 수행

---

### 2. queries/products.ts (88줄)
**경로**: `web/app/api/queries/products.ts`

**쿼리**: GET_PRODUCTS
```graphql
query GetProducts($first: Int!, $after: String) {
  products(first: $first, after: $after) {
    pageInfo { hasNextPage, endCursor }
    edges {
      node {
        id, title, handle, status
        variants(first: 10) { ... }
        images(first: 5) { ... }
      }
    }
  }
}
```

**TypeScript 타입**:
- `ProductNode`: id, title, handle, status, variants, images
- `VariantNode`: id, title, price, sku, inventoryQuantity
- `ImageNode`: id, url, altText
- `GetProductsResponse`: products { pageInfo, edges }
- `GetProductsVariables`: first, after?

**특징**:
- 페이지네이션 지원 (pageInfo, endCursor)
- Variants 최대 10개 조회
- Images 최대 5개 조회
- Over-fetching 방지 (필요한 필드만)

---

### 3. queries/orders.ts (103줄)
**경로**: `web/app/api/queries/orders.ts`

**쿼리**: GET_ORDERS
```graphql
query GetOrders($first: Int!, $query: String) {
  orders(first: $first, query: $query) {
    edges {
      node {
        id, name, createdAt
        displayFinancialStatus, displayFulfillmentStatus
        customer { id, email, firstName, lastName }
        lineItems(first: 10) { ... }
        totalPriceSet { shopMoney { amount, currencyCode } }
      }
    }
    pageInfo { hasNextPage, endCursor }
  }
}
```

**TypeScript 타입**:
- `OrderNode`: id, name, createdAt, financial/fulfillment status
- `CustomerNode`: id, email, firstName, lastName
- `LineItemNode`: id, title, quantity, originalUnitPriceSet
- `MoneyV2`: amount, currencyCode
- `GetOrdersResponse`: orders { edges, pageInfo }
- `GetOrdersVariables`: first, query?

**특징**:
- 검색 쿼리 지원 (query 파라미터)
- Customer 정보 포함
- LineItems 최대 10개 조회
- 페이지네이션 지원

---

### 4. queries/customers.ts (71줄)
**경로**: `web/app/api/queries/customers.ts`

**쿼리**: GET_CUSTOMERS
```graphql
query GetCustomers($first: Int!) {
  customers(first: $first) {
    edges {
      node {
        id, email, firstName, lastName, phone
        createdAt, updatedAt, ordersCount
        addresses { id, address1, address2, city, province, country, zip }
      }
    }
    pageInfo { hasNextPage, endCursor }
  }
}
```

**TypeScript 타입**:
- `CustomerNode`: id, email, firstName, lastName, phone, ordersCount
- `AddressNode`: id, address1, address2, city, province, country, zip
- `GetCustomersResponse`: customers { edges, pageInfo }
- `GetCustomersVariables`: first

**특징**:
- Addresses 전체 조회
- Orders Count 포함
- 페이지네이션 지원

---

### 5. mutations/products.ts (46줄)
**경로**: `web/app/api/mutations/products.ts`

**뮤테이션**: UPDATE_PRODUCT
```graphql
mutation UpdateProduct($input: ProductInput!) {
  productUpdate(input: $input) {
    product { id, title, status, handle }
    userErrors { field, message }
  }
}
```

**TypeScript 타입**:
- `ProductInput`: id (필수), title?, status?, handle?
- `UserError`: field[], message
- `ProductUpdateResult`: id, title, status, handle
- `UpdateProductResponse`: productUpdate { product, userErrors }
- `UpdateProductVariables`: input

**특징**:
- UserErrors 처리 (Shopify 표준)
- 부분 업데이트 지원 (optional 필드)

---

### 6. mutations/orders.ts (44줄)
**경로**: `web/app/api/mutations/orders.ts`

**뮤테이션**: UPDATE_ORDER
```graphql
mutation UpdateOrder($input: OrderInput!) {
  orderUpdate(input: $input) {
    order { id, name, note, displayFulfillmentStatus }
    userErrors { field, message }
  }
}
```

**TypeScript 타입**:
- `OrderInput`: id (필수), note?
- `UserError`: field[], message
- `OrderUpdateResult`: id, name, note, displayFulfillmentStatus
- `UpdateOrderResponse`: orderUpdate { order, userErrors }
- `UpdateOrderVariables`: input

**특징**:
- UserErrors 처리
- Note 업데이트 지원

---

## 코드 품질 검증

### 파일 크기 (CLAUDE.md 준수)
✅ client.ts: 214줄 (< 600줄)
✅ queries/products.ts: 88줄 (< 600줄)
✅ queries/orders.ts: 103줄 (< 600줄)
✅ queries/customers.ts: 71줄 (< 600줄)
✅ mutations/products.ts: 46줄 (< 600줄)
✅ mutations/orders.ts: 44줄 (< 600줄)
✅ **총합: 566줄** (목표: 700줄)

### TypeScript 타입 안정성
✅ 모든 쿼리/뮤테이션에 완전한 타입 정의
✅ Generic 타입 활용 (`query<T>()`, `mutate<T>()`)
✅ Interface 기반 설계
✅ Optional 타입 명시 (`?`)
✅ Union 타입 활용 (AppError.code)

### 에러 처리
✅ AppError 인터페이스 통일
✅ GraphQL errors → AppError 변환
✅ Network errors 처리
✅ Timeout errors 처리
✅ UserErrors 처리 (뮤테이션)

### 성능 최적화
✅ 재시도 로직 (exponential backoff)
✅ 타임아웃 설정 (5초)
✅ Over-fetching 방지 (필요한 필드만)
✅ 페이지네이션 지원

---

## 디렉토리 구조

```
web/app/api/
├── client.ts (214줄)
├── queries/
│   ├── products.ts (88줄)
│   ├── orders.ts (103줄)
│   └── customers.ts (71줄)
└── mutations/
    ├── products.ts (46줄)
    └── orders.ts (44줄)
```

---

## 사용 예시

### 클라이언트 초기화
```typescript
import { createGraphQLClient } from './api/client';

const client = createGraphQLClient(
  'your_access_token_here',
  'mystore.myshopify.com',
  '2025-01'
);
```

### 쿼리 실행
```typescript
import { GET_PRODUCTS, GetProductsResponse, GetProductsVariables } from './api/queries/products';

const response = await client.query<GetProductsResponse>(
  GET_PRODUCTS,
  { first: 50, after: null }
);

console.log(response.products.edges);
```

### 뮤테이션 실행
```typescript
import { UPDATE_PRODUCT, UpdateProductResponse, UpdateProductVariables } from './api/mutations/products';

const response = await client.mutate<UpdateProductResponse>(
  UPDATE_PRODUCT,
  { input: { id: 'gid://shopify/Product/123', status: 'ACTIVE' } }
);

if (response.productUpdate.userErrors.length > 0) {
  console.error('Errors:', response.productUpdate.userErrors);
}
```

### 에러 처리
```typescript
import { AppError } from './api/client';

try {
  const result = await client.query(GET_PRODUCTS, { first: 50 });
} catch (error) {
  const appError = error as AppError;
  
  if (appError.code === 'GRAPHQL_ERROR') {
    console.error('GraphQL error:', appError.message);
  } else if (appError.code === 'TIMEOUT_ERROR') {
    console.error('Request timed out');
  }
}
```

---

## 다음 모듈과의 연계

### State Management (modular-builder #2)
- `useGraphQL.ts` 훅에서 `client.query()` 사용
- 캐싱 로직 추가 (TTL: 5분)
- React Context로 클라이언트 인스턴스 공유

### UI Components (modular-builder #3)
- `useGraphQL()` 훅을 통해 간접 사용
- 쿼리/뮤테이션 타입 import
- `GetProductsResponse`, `GetOrdersResponse` 등 사용

### Tests (test-coverage)
- `client.test.ts`: 클라이언트 단위 테스트
- Mock fetch 사용
- 재시도 로직 검증
- 에러 처리 검증

---

## 성공 기준 (모두 충족)

✅ 6개 파일 생성
✅ 모든 파일 ≤ 600줄
✅ TypeScript 타입 완벽
✅ GraphQL 쿼리/뮤테이션 정확
✅ 에러 처리 (AppError)
✅ 즉시 저장 (파일 시스템)
✅ IMPLEMENTATION_STATUS.md 업데이트
✅ Serena 메모리 업데이트

---

## 참조 문서

- **설계 문서**: `MVP_MODULE_DESIGN.md`
- **구현 현황**: `IMPLEMENTATION_STATUS.md`
- **Shopify API 버전**: 2025-01
- **Shopify GraphQL Docs**: https://shopify.dev/docs/api/admin-graphql

---

**생성일**: 2025-11-11 22:40 UTC
