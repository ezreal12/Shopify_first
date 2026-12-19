# Shopify State Management 구현 완료

## 구현 날짜
2025-11-11

## 구현된 파일 목록

### 1. context/AuthContext.tsx (139줄)
**위치**: `web/app/context/AuthContext.tsx`

**핵심 기능**:
- 사용자 인증 상태 관리 (user, accessToken, scopes)
- localStorage 기반 영속성 (자동 복원)
- 인증 상태 체크 (isAuthenticated)
- 로그아웃 기능
- Auth 새로고침 (refreshAuth)

**TypeScript 타입**:
- `AuthUser`: shop, userId, email, scopes
- `AuthContextType`: 전체 컨텍스트 인터페이스

**주요 함수**:
- `setUser`: 사용자 정보 저장 (localStorage 동기화)
- `setAccessToken`: 액세스 토큰 저장 (localStorage 동기화)
- `logout`: 인증 정보 제거
- `refreshAuth`: localStorage에서 인증 복원
- `useAuth`: 커스텀 훅 (Context 접근)

**에러 처리**:
- localStorage 실패 시 console.error
- JSON 파싱 실패 시 에러 상태 설정
- 잘못된 데이터 자동 정리

### 2. context/AppContext.tsx (134줄)
**위치**: `web/app/context/AppContext.tsx`

**핵심 기능**:
- 앱 전역 상태 관리 (currentShop, appSettings)
- Toast 알림 시스템 (자동 제거 3초)
- 설정 관리 (theme, locale, currency, timezone)
- localStorage 기반 영속성

**TypeScript 타입**:
- `AppSettings`: theme, locale, currency, timezone
- `Notification`: type, message, id
- `NotificationType`: 'success' | 'error' | 'info' | 'warning'

**주요 함수**:
- `setCurrentShop`: 현재 상점 설정
- `setAppSettings`: 설정 전체 교체
- `updateAppSettings`: 설정 부분 업데이트
- `showNotification`: 알림 표시 (자동 제거 타이머)
- `clearNotification`: 알림 즉시 제거
- `useApp`: 커스텀 훅 (Context 접근)

**알림 시스템 특징**:
- 고유 ID 생성 (timestamp + random)
- 기본 3초 후 자동 제거
- duration=0 시 수동 제거 필요
- 중복 제거 방지 (ID 체크)

### 3. hooks/useGraphQL.ts (161줄)
**위치**: `web/app/hooks/useGraphQL.ts`

**핵심 기능**:
- Shopify GraphQL Admin API 호출
- 자동 캐싱 (TTL 5분 기본)
- Abort Controller로 요청 취소
- 에러 처리 및 재시도 지원

**캐싱 전략**:
- Map 기반 메모리 캐시
- 캐시 키: `query_${JSON.stringify(variables)}`
- 기본 TTL: 5분 (300,000ms)
- `clearGraphQLCache()`: 전체 캐시 삭제
- `clearGraphQLCacheByKey(key)`: 특정 키 패턴 삭제

**TypeScript 타입**:
- `UseGraphQLOptions`: cacheTime, skip, refetchOnMount
- `UseGraphQLResult<T>`: data, loading, error, refetch
- `GraphQLError`: Shopify GraphQL 에러 타입
- `GraphQLResponse<T>`: 응답 타입

**주요 함수**:
- `useGraphQL<T>`: GraphQL 쿼리 실행 훅
- `clearGraphQLCache()`: 전체 캐시 초기화
- `clearGraphQLCacheByKey(key)`: 부분 캐시 삭제

**옵션**:
- `skip`: 쿼리 실행 건너뛰기
- `cacheTime`: 캐시 유지 시간 (ms)
- `refetchOnMount`: 마운트 시 자동 refetch

**에러 처리**:
- HTTP 에러 (status code)
- GraphQL 에러 (errors 배열)
- AbortError 무시 (요청 취소)
- 에러 로그 자동 출력

**API 버전**:
- 기본: `2025-01`
- 엔드포인트: `https://{shop}/admin/api/{version}/graphql.json`

### 4. hooks/index.ts (7줄)
**위치**: `web/app/hooks/index.ts`

**역할**: 모든 훅 및 타입 통합 export

**Export 목록**:
- `useAuth`: AuthContext 훅
- `useApp`: AppContext 훅
- `useGraphQL`: GraphQL 훅
- `clearGraphQLCache`: 캐시 삭제 함수
- `clearGraphQLCacheByKey`: 부분 캐시 삭제 함수

**Export 타입**:
- `AuthUser`, `AuthContextType`
- `AppSettings`, `Notification`, `NotificationType`, `AppContextType`
- `UseGraphQLOptions`, `UseGraphQLResult`

## 파일 크기 준수

| 파일 | 라인 수 | 제한 | 상태 |
|------|---------|------|------|
| AuthContext.tsx | 139줄 | 600줄 | ✅ 통과 |
| AppContext.tsx | 134줄 | 600줄 | ✅ 통과 |
| useGraphQL.ts | 161줄 | 600줄 | ✅ 통과 |
| index.ts | 7줄 | 600줄 | ✅ 통과 |
| **총합** | **441줄** | **600줄 목표** | ✅ 통과 |

## 설계 원칙 준수

### ✅ React Context API
- AuthProvider, AppProvider 사용
- 컴포넌트 트리 최상위에서 감싸기
- `useContext` 기반 커스텀 훅 제공

### ✅ TypeScript 타입 안정성
- 모든 인터페이스 명시
- 제네릭 타입 지원 (useGraphQL<T>)
- 에러 타입 처리

### ✅ 에러 처리
- try-catch 블록
- localStorage 실패 처리
- GraphQL 에러 변환
- console.error 로깅

### ✅ 성능 최적화
- useCallback으로 함수 메모이제이션
- 캐싱으로 불필요한 API 호출 감소
- AbortController로 중복 요청 취소
- localStorage 읽기 최소화

### ✅ 재사용성
- 독립적인 Context 분리
- 커스텀 훅 제공
- 타입 export로 외부 사용 지원

## 사용 예시

### Context Providers 설정
```tsx
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';

function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <YourApp />
      </AppProvider>
    </AuthProvider>
  );
}
```

### useAuth 사용
```tsx
import { useAuth } from './hooks';

function LoginComponent() {
  const { user, accessToken, isAuthenticated, setUser, setAccessToken, logout } = useAuth();

  const handleLogin = (userData, token) => {
    setUser(userData);
    setAccessToken(token);
  };

  return (
    <div>
      {isAuthenticated ? (
        <p>Welcome, {user.shop}!</p>
      ) : (
        <button onClick={handleLogin}>Login</button>
      )}
    </div>
  );
}
```

### useApp 사용
```tsx
import { useApp } from './hooks';

function NotificationComponent() {
  const { notification, showNotification, clearNotification } = useApp();

  const handleSuccess = () => {
    showNotification('success', 'Operation completed!');
  };

  return (
    <div>
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
          <button onClick={clearNotification}>×</button>
        </div>
      )}
    </div>
  );
}
```

### useGraphQL 사용
```tsx
import { useGraphQL } from './hooks';

const PRODUCTS_QUERY = `
  query GetProducts($first: Int!) {
    products(first: $first) {
      edges {
        node {
          id
          title
          handle
        }
      }
    }
  }
`;

function ProductsComponent() {
  const { data, loading, error, refetch } = useGraphQL(
    PRODUCTS_QUERY,
    { first: 10 },
    { cacheTime: 10 * 60 * 1000 } // 10분 캐싱
  );

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div>
      {data?.products?.edges.map(({ node }) => (
        <div key={node.id}>{node.title}</div>
      ))}
      <button onClick={refetch}>Refresh</button>
    </div>
  );
}
```

## 다음 단계 (다른 모듈과 병렬 진행)

이 State Management 모듈은 다음 모듈들과 통합됩니다:

1. **API Layer** (modular-builder #1)
   - GraphQL Client 구현
   - useGraphQL과 연동
   - 쿼리/뮤테이션 정의

2. **UI Components** (modular-builder #3)
   - useAuth로 인증 상태 표시
   - useApp으로 알림 표시
   - useGraphQL로 데이터 fetching

3. **Pages/Routes** (modular-builder #1)
   - Context Providers로 앱 감싸기
   - 페이지별 상태 관리

## 검증 필요 사항

- [ ] TypeScript 컴파일 확인
- [ ] React 의존성 설치 확인
- [ ] Context Providers 설정
- [ ] 실제 GraphQL 엔드포인트 테스트
- [ ] localStorage 동작 확인
- [ ] 알림 시스템 UI 통합

## 참조 문서

- Serena 메모리: shopify_architecture_design
- Serena 메모리: shopify_mvp_module_design
- CLAUDE.md (프로젝트 규칙)
