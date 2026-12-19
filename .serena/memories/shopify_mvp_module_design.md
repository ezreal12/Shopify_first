# Shopify MVP 모듈 설계 메모리

## 6개 핵심 모듈

### 1. API Layer (GraphQL Client)
- **파일 수**: 6개 (client.ts, queries x3, mutations x2)
- **라인 수**: 700줄 총합
- **책임**: Shopify GraphQL Admin API 통신, 쿼리/뮤테이션 실행, 에러 처리
- **의존성**: @shopify/admin-api-client
- **구현 포인트**: 싱글톤 패턴, 재시도 로직 (3회), 타임아웃 5초, GraphQL → AppError 변환

### 2. State Management (Context & Hooks)
- **파일 수**: 4개 (AuthContext, AppContext, useGraphQL, index)
- **라인 수**: 600줄 총합
- **책임**: 인증 상태, 앱 전역 상태, GraphQL 호출 + 캐싱, Toast 알림
- **의존성**: React Context API, app/api/client
- **구현 포인트**: localStorage 토큰 저장, 캐싱 (TTL 5분), Toast 3초 자동 제거

### 3. UI Components (Polaris)
- **파일 수**: 8개 (Layout, ProductGrid, ProductCard, OrderList, OrderRow, ErrorBoundary, LoadingSpinner, index)
- **라인 수**: 1,650줄 총합
- **책임**: Polaris UI 렌더링, 사용자 상호작용, State/API 연결
- **의존성**: @shopify/polaris, app/context, app/hooks
- **구현 포인트**: Polaris Web Components (`<ui-*>`), Props 기반 설계, ErrorBoundary

### 4. Pages/Routes (React Router)
- **파일 수**: 4개 (_index, products._index, orders._index, settings)
- **라인 수**: 800줄 총합
- **책임**: 페이지 레이아웃, 라우트 정의, 컴포넌트 조합
- **의존성**: React Router v7, app/components
- **구현 포인트**: 파일 기반 라우팅, Layout으로 감싸기, 최소 코드

### 5. GDPR Webhooks
- **파일 수**: 6개 (customers-redact, shop-redact, customers-data-request, utils x3)
- **라인 수**: 800줄 총합
- **책임**: GDPR 웹훅 처리 (필수!), HMAC 검증, 데이터 삭제/요청
- **의존성**: crypto (Node.js)
- **구현 포인트**: HMAC 검증 필수, 30일 타임아웃 (data_request), 48시간 (redact), 200 응답

### 6. Tests
- **파일 수**: 4개 (unit x2, integration x2)
- **라인 수**: 950줄 총합
- **책임**: 단위 테스트, 통합 테스트, 웹훅 테스트
- **의존성**: vitest, @testing-library/react
- **구현 포인트**: Mock (fetch, GraphQL), 커버리지 90%+ (단위), 70%+ (통합)

## 모듈 간 의존성

```
Pages/Routes → UI Components → State Management → API Layer → Shopify API
GDPR Webhooks ← Shopify (독립적)
Tests → 모든 모듈 (검증)
```

## 구현 순서

1. **순서 1**: API Layer (기초, 2-3일) - modular-builder #1
2. **순서 2-4 (병렬)**:
   - State Management (2-3일) - modular-builder #2
   - UI Components (3-4일) - modular-builder #3
   - GDPR Webhooks (2-3일, 독립적) - modular-builder #4
3. **순서 5**: Pages/Routes (1-2일) - modular-builder #1
4. **순서 6**: Tests (2-3일) - test-coverage

## 파일 크기 제약

- **최대 라인 수**: 400줄 (Layout.tsx)
- **모든 파일**: ≤ 600줄 ✅
- **총 파일**: 32개
- **총 라인 수**: 5,500줄

## 핵심 설계 원칙

1. **계층 분리**: UI → State → API → External
2. **모듈 경계**: 명확한 책임 분리
3. **재사용성**: Props 기반, 모듈화
4. **에러 처리**: AppError 통일
5. **GDPR 필수**: 3개 웹훅 (심사 통과 60% 영향)

## 다음 단계

- 4개 modular-builder 병렬 실행 (API, State, UI, Webhooks)
- test-coverage로 테스트 작성
- post-task-cleanup으로 최적화

## 참조 문서

- `MVP_MODULE_DESIGN.md` (상세 설계)
- Serena 메모리: shopify_architecture_design, shopify_implementation_plan
