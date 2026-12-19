# Phase 2 MVP 모듈 설계

## 개요

Shopify_first 프로젝트의 MVP 개발을 위한 6개 핵심 모듈 설계입니다.

**총 파일 수**: 26개
**모든 파일**: 최대 600줄 이하 (CLAUDE.md 준수)
**아키텍처**: 계층형 (UI → State → API → External)

---

## 모듈 1: API Layer (GraphQL Client & Queries)

### 목적
Shopify GraphQL Admin API와의 통신을 전담하는 계층

### 파일 목록

#### 1. `app/api/client.ts` (300줄)
```typescript
// GraphQL 클라이언트 초기화
// - createAdminApiClient 설정
// - query(), mutate() 함수
// - 에러 핸들링 (GraphQL → AppError)
// - 재시도 로직 (최대 3회)
// - 타임아웃 설정 (5초)
```

**책임**:
- GraphQL 클라이언트 싱글톤 생성
- 쿼리/뮤테이션 실행
- GraphQL 에러 → AppError 변환
- 재시도 로직 (네트워크 실패)

**입력**: storeDomain, apiVersion, accessToken
**출력**: query(), mutate() 함수
**의존성**: @shopify/admin-api-client

#### 2. `app/api/queries/products.ts` (100줄)
```graphql
# GetProducts 쿼리
query GetProducts($first: Int!, $query: String) {
  products(first: $first, query: $query) {
    edges {
      node {
        id
        title
        handle
        status
        totalInventory
        priceRangeV2 {
          minVariantPrice {
            amount
            currencyCode
          }
        }
        featuredImage {
          url(transform: { maxWidth: 300 })
        }
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
```

**책임**:
- GetProducts 쿼리 정의
- 제품 타입 정의
- 페이지네이션 지원

**입력**: first (number), query (string)
**출력**: ProductConnection
**의존성**: app/types/product.ts

#### 3. `app/api/queries/orders.ts` (100줄)
```graphql
# GetOrders 쿼리
query GetOrders($first: Int!) {
  orders(first: $first) {
    edges {
      node {
        id
        name
        createdAt
        totalPriceSet {
          shopMoney {
            amount
            currencyCode
          }
        }
        customer {
          firstName
          lastName
        }
        fulfillmentStatus
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
```

**책임**:
- GetOrders 쿼리 정의
- 주문 타입 정의
- 페이지네이션 지원

**입력**: first (number)
**출력**: OrderConnection
**의존성**: app/types/order.ts

#### 4. `app/api/queries/customers.ts` (100줄)
```graphql
# GetCustomers 쿼리
query GetCustomers($first: Int!, $query: String) {
  customers(first: $first, query: $query) {
    edges {
      node {
        id
        firstName
        lastName
        email
        phone
        ordersCount
        totalSpentV2 {
          amount
          currencyCode
        }
        createdAt
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
```

**책임**:
- GetCustomers 쿼리 정의
- 고객 타입 정의
- 페이지네이션 지원

**입력**: first (number), query (string)
**출력**: CustomerConnection
**의존성**: app/types/customer.ts

#### 5. `app/api/mutations/products.ts` (50줄)
```graphql
# UpdateProduct 뮤테이션
mutation UpdateProduct($input: ProductInput!) {
  productUpdate(input: $input) {
    product {
      id
      title
      status
    }
    userErrors {
      field
      message
    }
  }
}
```

**책임**:
- UpdateProduct 뮤테이션
- userErrors 처리

**입력**: ProductInput
**출력**: Product | userErrors
**의존성**: app/types/product.ts

#### 6. `app/api/mutations/orders.ts` (50줄)
```graphql
# UpdateOrder 뮤테이션
mutation UpdateOrder($input: OrderInput!) {
  orderUpdate(input: $input) {
    order {
      id
      name
      fulfillmentStatus
    }
    userErrors {
      field
      message
    }
  }
}
```

**책임**:
- UpdateOrder 뮤테이션
- userErrors 처리

**입력**: OrderInput
**출력**: Order | userErrors
**의존성**: app/types/order.ts

### 모듈 경계
- ✅ **내부**: GraphQL 처리만 담당
- ❌ **외부**: Context, UI 컴포넌트는 직접 접근 금지

### 에러 처리
```typescript
interface AppError {
  code: 'GRAPHQL_ERROR' | 'NETWORK_ERROR' | 'TIMEOUT_ERROR';
  message: string;
  statusCode: number;
  context?: Record<string, any>;
}
```

### 구현 포인트
- GraphQL Client 싱글톤 패턴
- 쿼리 정의: 필요한 필드만 (Over-fetching 방지)
- 에러 변환: GraphQL errors → AppError
- 재시도: 네트워크 실패 시 최대 3회
- 타임아웃: 5초 (Shopify 권장)

---

## 모듈 2: State Management (Context & Hooks)

### 목적
앱 전역 상태 및 인증 상태를 관리하는 계층

### 파일 목록

#### 1. `app/context/AuthContext.tsx` (200줄)
```typescript
// 인증 상태 관리
interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  scopes: string[];
  isAuthenticated: boolean;
  login: (token: string) => void;
  logout: () => void;
}

// Provider 컴포넌트
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  // localStorage에서 토큰 복원
  useEffect(() => {
    const token = localStorage.getItem('shopify_access_token');
    if (token) {
      setAccessToken(token);
      // 사용자 정보 fetch
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, accessToken, ... }}>
      {children}
    </AuthContext.Provider>
  );
}

// 커스텀 훅
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
```

**책임**:
- 사용자 인증 상태
- 액세스 토큰 관리
- 권한 스코프 관리
- 로그인/로그아웃 처리

**입력**: accessToken (string)
**출력**: AuthContextType
**의존성**: app/types/user.ts

#### 2. `app/context/AppContext.tsx` (200줄)
```typescript
// 앱 전역 상태 관리
interface AppContextType {
  currentStore: Store | null;
  settings: AppSettings;
  locale: string;
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
}

// Provider 컴포넌트
export function AppProvider({ children }: { children: ReactNode }) {
  const [currentStore, setCurrentStore] = useState<Store | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);

    // 3초 후 자동 제거
    setTimeout(() => removeToast(id), 3000);
  }, []);

  return (
    <AppContext.Provider value={{ currentStore, toasts, addToast, ... }}>
      {children}
    </AppContext.Provider>
  );
}

// 커스텀 훅
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
```

**책임**:
- 현재 스토어 정보
- 앱 설정 관리
- 로케일 (다국어)
- 토스트 알림 관리

**입력**: Store, AppSettings
**출력**: AppContextType
**의존성**: app/types/store.ts, app/types/toast.ts

#### 3. `app/hooks/useGraphQL.ts` (150줄)
```typescript
// GraphQL 호출 + 캐싱
export function useGraphQL<T>(
  queryKey: string,
  query: string,
  variables?: Record<string, any>
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<AppError | null>(null);

  // 간단한 캐싱 (Map)
  const cache = useRef(new Map<string, { data: any; timestamp: number }>());

  const fetchData = useCallback(async () => {
    const cacheKey = `${queryKey}:${JSON.stringify(variables)}`;
    const cached = cache.current.get(cacheKey);

    // 캐시 TTL: 5분
    if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) {
      setData(cached.data);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const result = await client.query({ query, variables });
      setData(result.data);
      cache.current.set(cacheKey, { data: result.data, timestamp: Date.now() });
    } catch (err) {
      setError(err as AppError);
    } finally {
      setLoading(false);
    }
  }, [queryKey, query, variables]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    cache.current.clear();
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch };
}
```

**책임**:
- GraphQL 쿼리 실행
- 결과 캐싱 (TTL: 5분)
- 로딩/에러 상태 관리
- refetch 함수 제공

**입력**: queryKey (string), query (string), variables (object)
**출력**: { data, loading, error, refetch }
**의존성**: app/api/client.ts

#### 4. `app/hooks/index.ts` (50줄)
```typescript
// 모든 훅 export
export { useAuth } from './useAuth';
export { useApp } from './useApp';
export { useGraphQL } from './useGraphQL';
```

**책임**:
- 훅 통합 export

**입력**: N/A
**출력**: 모든 훅
**의존성**: 각 훅 파일

### 모듈 경계
- ✅ **내부**: 상태 관리, GraphQL 호출
- ❌ **외부**: UI 컴포넌트에서만 사용

### 구현 포인트
- Context API: 전역 상태 공유
- localStorage: 세션 저장 (accessToken)
- 캐싱: Map으로 간단히 구현 (TTL: 5분)
- 에러 처리: AppError 통일
- Toast: 3초 후 자동 제거

---

## 모듈 3: UI Components (Polaris)

### 목적
Shopify Polaris 기반 사용자 인터페이스 렌더링

### 파일 목록

#### 1. `app/components/Layout.tsx` (400줄)
```typescript
// 앱 레이아웃 (헤더, 사이드바, 컨텐츠)
export function Layout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { currentStore } = useApp();

  return (
    <ui-app-provider>
      {/* 헤더 */}
      <ui-top-bar>
        <ui-top-bar-title>
          {currentStore?.name || 'Shopify App'}
        </ui-top-bar-title>
        <ui-top-bar-secondary-menu>
          <ui-avatar customer={false} initials={user?.firstName[0]} />
        </ui-top-bar-secondary-menu>
      </ui-top-bar>

      {/* 사이드바 */}
      <ui-navigation>
        <ui-navigation-item url="/" label="Dashboard" />
        <ui-navigation-item url="/products" label="Products" />
        <ui-navigation-item url="/orders" label="Orders" />
        <ui-navigation-item url="/settings" label="Settings" />
      </ui-navigation>

      {/* 메인 컨텐츠 */}
      <ui-page>
        {children}
      </ui-page>
    </ui-app-provider>
  );
}
```

**책임**:
- 앱 전체 레이아웃
- 헤더 (상단 바)
- 사이드바 (네비게이션)
- 메인 컨텐츠 영역

**입력**: children (ReactNode)
**출력**: JSX.Element
**의존성**: @shopify/polaris, app/context/AuthContext, app/context/AppContext

#### 2. `app/components/products/ProductGrid.tsx` (350줄)
```typescript
// 제품 그리드 (ResourceList 사용)
export function ProductGrid() {
  const { data: products, loading, error, refetch } = useGraphQL<ProductConnection>(
    'products',
    GET_PRODUCTS,
    { first: 50 }
  );

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBanner error={error} />;

  return (
    <ui-layout>
      <ui-layout-section>
        {/* 검색 필터 */}
        <ui-filters>
          <ui-text-field
            placeholder="Search products..."
            onChange={handleSearch}
          />
        </ui-filters>

        {/* 제품 목록 */}
        <ui-resource-list>
          {products?.edges.map(({ node: product }) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ui-resource-list>

        {/* 페이지네이션 */}
        {products?.pageInfo.hasNextPage && (
          <ui-button onClick={loadMore}>Load More</ui-button>
        )}
      </ui-layout-section>
    </ui-layout>
  );
}
```

**책임**:
- 제품 목록 렌더링
- 검색 필터 UI
- 페이지네이션 처리
- ProductCard 호출

**입력**: N/A (useGraphQL로 데이터 페칭)
**출력**: JSX.Element
**의존성**: app/hooks/useGraphQL, app/components/products/ProductCard

#### 3. `app/components/products/ProductCard.tsx` (200줄)
```typescript
// 개별 제품 카드
interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToast } = useApp();

  const handleStatusToggle = async () => {
    try {
      await client.mutate({
        mutation: UPDATE_PRODUCT,
        variables: {
          input: {
            id: product.id,
            status: product.status === 'ACTIVE' ? 'DRAFT' : 'ACTIVE'
          }
        }
      });
      addToast({ content: 'Product updated', type: 'success' });
    } catch (err) {
      addToast({ content: err.message, type: 'error' });
    }
  };

  return (
    <ui-resource-item id={product.id}>
      <ui-thumbnail
        source={product.featuredImage?.url}
        alt={product.title}
      />

      <div>
        <ui-text variant="headingMd">{product.title}</ui-text>
        <ui-text variant="bodySm" color="subdued">
          ${product.priceRangeV2.minVariantPrice.amount}
        </ui-text>
      </div>

      <ui-badge status={product.status === 'ACTIVE' ? 'success' : 'info'}>
        {product.status}
      </ui-badge>

      <ui-button onClick={handleStatusToggle}>
        Toggle Status
      </ui-button>
    </ui-resource-item>
  );
}
```

**책임**:
- 제품 카드 UI
- 상태 토글 (ACTIVE ↔ DRAFT)
- 썸네일, 가격, 배지 표시

**입력**: product (Product)
**출력**: JSX.Element
**의존성**: app/types/product.ts, app/context/AppContext

#### 4. `app/components/orders/OrderList.tsx` (300줄)
```typescript
// 주문 목록
export function OrderList() {
  const { data: orders, loading, error } = useGraphQL<OrderConnection>(
    'orders',
    GET_ORDERS,
    { first: 50 }
  );

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorBanner error={error} />;

  return (
    <ui-layout>
      <ui-layout-section>
        <ui-data-table
          columnContentTypes={['text', 'text', 'numeric', 'text', 'text']}
          headings={['Order', 'Date', 'Customer', 'Total', 'Status']}
          rows={orders?.edges.map(({ node: order }) => [
            order.name,
            new Date(order.createdAt).toLocaleDateString(),
            `${order.customer.firstName} ${order.customer.lastName}`,
            `${order.totalPriceSet.shopMoney.amount} ${order.totalPriceSet.shopMoney.currencyCode}`,
            order.fulfillmentStatus
          ])}
        />
      </ui-layout-section>
    </ui-layout>
  );
}
```

**책임**:
- 주문 목록 테이블
- 날짜 포맷팅
- 고객 정보 표시

**입력**: N/A (useGraphQL로 데이터 페칭)
**출력**: JSX.Element
**의존성**: app/hooks/useGraphQL

#### 5. `app/components/orders/OrderRow.tsx` (150줄)
```typescript
// 개별 주문 행 (확장 가능)
interface OrderRowProps {
  order: Order;
}

export function OrderRow({ order }: OrderRowProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <ui-resource-item
        id={order.id}
        onClick={() => setExpanded(!expanded)}
      >
        <div>
          <ui-text variant="headingMd">{order.name}</ui-text>
          <ui-text variant="bodySm" color="subdued">
            {new Date(order.createdAt).toLocaleString()}
          </ui-text>
        </div>

        <ui-badge status={order.fulfillmentStatus === 'FULFILLED' ? 'success' : 'warning'}>
          {order.fulfillmentStatus}
        </ui-badge>
      </ui-resource-item>

      {expanded && (
        <ui-collapsible open={expanded}>
          {/* 주문 상세 정보 */}
          <ui-text-container>
            <p>Customer: {order.customer.firstName} {order.customer.lastName}</p>
            <p>Total: ${order.totalPriceSet.shopMoney.amount}</p>
          </ui-text-container>
        </ui-collapsible>
      )}
    </>
  );
}
```

**책임**:
- 개별 주문 행
- 확장/축소 기능
- 주문 상세 정보 표시

**입력**: order (Order)
**출력**: JSX.Element
**의존성**: app/types/order.ts

#### 6. `app/components/shared/ErrorBoundary.tsx` (150줄)
```typescript
// React Error Boundary
export class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
    // Sentry 등 에러 트래킹 서비스 전송
  }

  render() {
    if (this.state.hasError) {
      return (
        <ui-banner status="critical">
          <p>Something went wrong: {this.state.error?.message}</p>
          <ui-button onClick={() => this.setState({ hasError: false, error: null })}>
            Try Again
          </ui-button>
        </ui-banner>
      );
    }

    return this.props.children;
  }
}
```

**책임**:
- React 에러 캐치
- 에러 UI 표시
- 재시도 기능

**입력**: children (ReactNode)
**출력**: JSX.Element
**의존성**: React

#### 7. `app/components/shared/LoadingSpinner.tsx` (50줄)
```typescript
// 로딩 스피너
export function LoadingSpinner() {
  return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <ui-spinner size="large" />
      <ui-text variant="bodySm" color="subdued">
        Loading...
      </ui-text>
    </div>
  );
}
```

**책임**:
- 로딩 UI

**입력**: N/A
**출력**: JSX.Element
**의존성**: @shopify/polaris

#### 8. `app/components/index.ts` (50줄)
```typescript
// 모든 컴포넌트 export
export { Layout } from './Layout';
export { ProductGrid } from './products/ProductGrid';
export { ProductCard } from './products/ProductCard';
export { OrderList } from './orders/OrderList';
export { OrderRow } from './orders/OrderRow';
export { ErrorBoundary } from './shared/ErrorBoundary';
export { LoadingSpinner } from './shared/LoadingSpinner';
```

**책임**:
- 컴포넌트 통합 export

**입력**: N/A
**출력**: 모든 컴포넌트
**의존성**: 각 컴포넌트 파일

### 모듈 경계
- ✅ **내부**: Polaris UI 렌더링, 사용자 상호작용
- ❌ **외부**: 라우트 페이지에서만 호출

### 구현 포인트
- Polaris Web Components 사용 (`<ui-*>` 태그)
- Props 기반 설계 (재사용 가능)
- ErrorBoundary로 컴포넌트 감싸기
- 로딩/에러 상태 표시
- 토스트 알림 (addToast 사용)

---

## 모듈 4: Pages/Routes (React Router)

### 목적
React Router v7 기반 페이지 라우팅 및 레이아웃 구성

### 파일 목록

#### 1. `app/routes/_index.tsx` (300줄)
```typescript
// 홈/대시보드 페이지
export default function Index() {
  const { user } = useAuth();
  const { currentStore } = useApp();

  return (
    <Layout>
      <ui-page title="Dashboard">
        <ui-layout>
          {/* 주요 지표 카드 */}
          <ui-layout-section variant="oneThird">
            <ui-card title="Total Products">
              <ui-text variant="headingXl">123</ui-text>
            </ui-card>
          </ui-layout-section>

          <ui-layout-section variant="oneThird">
            <ui-card title="Total Orders">
              <ui-text variant="headingXl">456</ui-text>
            </ui-card>
          </ui-layout-section>

          <ui-layout-section variant="oneThird">
            <ui-card title="Total Customers">
              <ui-text variant="headingXl">789</ui-text>
            </ui-card>
          </ui-layout-section>

          {/* 최근 주문 목록 */}
          <ui-layout-section>
            <ui-card title="Recent Orders">
              <OrderList />
            </ui-card>
          </ui-layout-section>
        </ui-layout>
      </ui-page>
    </Layout>
  );
}
```

**책임**:
- 대시보드 페이지
- 주요 지표 표시
- 최근 주문 목록

**입력**: N/A
**출력**: JSX.Element
**의존성**: app/components/Layout, app/components/orders/OrderList

#### 2. `app/routes/products._index.tsx` (150줄)
```typescript
// 제품 목록 페이지
export default function ProductsIndex() {
  return (
    <Layout>
      <ui-page
        title="Products"
        primaryAction={{
          content: 'Add Product',
          onAction: () => {
            // 제품 추가 모달 열기
          }
        }}
      >
        <ProductGrid />
      </ui-page>
    </Layout>
  );
}
```

**책임**:
- 제품 목록 페이지
- "Add Product" 버튼
- ProductGrid 렌더링

**입력**: N/A
**출력**: JSX.Element
**의존성**: app/components/Layout, app/components/products/ProductGrid

#### 3. `app/routes/orders._index.tsx` (150줄)
```typescript
// 주문 목록 페이지
export default function OrdersIndex() {
  return (
    <Layout>
      <ui-page title="Orders">
        <OrderList />
      </ui-page>
    </Layout>
  );
}
```

**책임**:
- 주문 목록 페이지
- OrderList 렌더링

**입력**: N/A
**출력**: JSX.Element
**의존성**: app/components/Layout, app/components/orders/OrderList

#### 4. `app/routes/settings.tsx` (200줄)
```typescript
// 설정 페이지
export default function Settings() {
  const { settings, updateSettings } = useApp();
  const [formData, setFormData] = useState(settings);

  const handleSave = async () => {
    updateSettings(formData);
    // 성공 토스트
  };

  return (
    <Layout>
      <ui-page title="Settings">
        <ui-layout>
          <ui-layout-section>
            <ui-card title="App Settings">
              <ui-form onSubmit={handleSave}>
                <ui-form-layout>
                  <ui-text-field
                    label="App Name"
                    value={formData.appName}
                    onChange={(value) => setFormData({ ...formData, appName: value })}
                  />

                  <ui-select
                    label="Language"
                    options={[
                      { label: 'English', value: 'en' },
                      { label: 'Korean', value: 'ko' }
                    ]}
                    value={formData.locale}
                    onChange={(value) => setFormData({ ...formData, locale: value })}
                  />

                  <ui-button submit>Save</ui-button>
                </ui-form-layout>
              </ui-form>
            </ui-card>
          </ui-layout-section>
        </ui-layout>
      </ui-page>
    </Layout>
  );
}
```

**책임**:
- 설정 페이지
- 앱 설정 폼
- 저장 처리

**입력**: N/A
**출력**: JSX.Element
**의존성**: app/components/Layout, app/context/AppContext

### 모듈 경계
- ✅ **내부**: 페이지 레이아웃, 컴포넌트 조합
- ❌ **외부**: 메인 App 컴포넌트에서 라우팅

### 구현 포인트
- React Router v7 파일 기반 라우팅
- `_index.tsx`: 기본 인덱스 페이지
- `products._index.tsx`: /products 경로
- Layout 컴포넌트로 감싸기
- 최소 코드: 컴포넌트 조합만

---

## 모듈 5: GDPR Webhooks

### 목적
Shopify GDPR 웹훅 처리 (App Store 심사 필수)

### 파일 목록

#### 1. `extensions/webhook-handlers/customers-redact.ts` (200줄)
```typescript
// 고객 데이터 삭제 요청 (GDPR)
import { verifyHmac } from './utils/hmac';
import { createResponse } from './utils/response';
import { handleError } from './utils/error-handler';

export async function customersRedact(req: Request): Promise<Response> {
  try {
    // 1. HMAC 검증
    const body = await req.text();
    const hmac = req.headers.get('X-Shopify-Hmac-Sha256');

    if (!verifyHmac(body, hmac)) {
      return createResponse({ error: 'Invalid HMAC' }, 401);
    }

    // 2. 요청 파싱
    const payload = JSON.parse(body);
    const { shop_id, customer } = payload;

    console.log(`[GDPR] Customer redact requested for shop ${shop_id}, customer ${customer.id}`);

    // 3. 고객 데이터 삭제 (48시간 이내 처리 필수)
    // TODO: 데이터베이스에서 customer.id 관련 데이터 삭제
    // - 주문 내역 (선택: 익명화)
    // - 고객 프로필
    // - 이메일, 전화번호 등

    // 4. 로그 기록
    console.log(`[GDPR] Customer ${customer.id} data deleted`);

    // 5. 200 응답 (재시도 방지)
    return createResponse({ success: true }, 200);
  } catch (error) {
    return handleError(error);
  }
}
```

**책임**:
- 고객 데이터 삭제 요청 처리
- HMAC 검증
- 48시간 이내 처리
- 200 응답

**입력**: Request (POST body)
**출력**: Response (200 OK)
**의존성**: utils/hmac, utils/response, utils/error-handler

#### 2. `extensions/webhook-handlers/shop-redact.ts` (150줄)
```typescript
// 스토어 데이터 삭제 요청 (GDPR)
import { verifyHmac } from './utils/hmac';
import { createResponse } from './utils/response';
import { handleError } from './utils/error-handler';

export async function shopRedact(req: Request): Promise<Response> {
  try {
    // 1. HMAC 검증
    const body = await req.text();
    const hmac = req.headers.get('X-Shopify-Hmac-Sha256');

    if (!verifyHmac(body, hmac)) {
      return createResponse({ error: 'Invalid HMAC' }, 401);
    }

    // 2. 요청 파싱
    const payload = JSON.parse(body);
    const { shop_id, shop_domain } = payload;

    console.log(`[GDPR] Shop redact requested for shop ${shop_id} (${shop_domain})`);

    // 3. 스토어 데이터 삭제 (48시간 이내 처리 필수)
    // TODO: 데이터베이스에서 shop_id 관련 데이터 삭제
    // - 모든 고객 데이터
    // - 모든 주문 데이터
    // - 앱 설정
    // - 액세스 토큰 (DB에 저장한 경우)

    // 4. 로그 기록
    console.log(`[GDPR] Shop ${shop_id} data deleted`);

    // 5. 200 응답
    return createResponse({ success: true }, 200);
  } catch (error) {
    return handleError(error);
  }
}
```

**책임**:
- 스토어 전체 데이터 삭제
- HMAC 검증
- 48시간 이내 처리
- 200 응답

**입력**: Request (POST body)
**출력**: Response (200 OK)
**의존성**: utils/hmac, utils/response, utils/error-handler

#### 3. `extensions/webhook-handlers/customers-data-request.ts` (250줄)
```typescript
// 고객 데이터 요청 (GDPR)
import { verifyHmac } from './utils/hmac';
import { createResponse } from './utils/response';
import { handleError } from './utils/error-handler';

export async function customersDataRequest(req: Request): Promise<Response> {
  try {
    // 1. HMAC 검증
    const body = await req.text();
    const hmac = req.headers.get('X-Shopify-Hmac-Sha256');

    if (!verifyHmac(body, hmac)) {
      return createResponse({ error: 'Invalid HMAC' }, 401);
    }

    // 2. 요청 파싱
    const payload = JSON.parse(body);
    const { shop_id, customer, data_request } = payload;

    console.log(`[GDPR] Customer data request for shop ${shop_id}, customer ${customer.id}`);

    // 3. 고객 데이터 수집 (30일 이내 제공 필수)
    // TODO: 데이터베이스에서 customer.id 관련 데이터 수집
    const customerData = {
      customer_id: customer.id,
      email: customer.email,
      phone: customer.phone,
      orders: [], // 주문 내역
      // 기타 수집된 데이터
    };

    // 4. 이메일 발송 (또는 데이터 파일 생성)
    // TODO: 고객에게 이메일로 데이터 발송
    // - JSON 파일 첨부
    // - 또는 다운로드 링크 제공

    console.log(`[GDPR] Customer ${customer.id} data prepared`);

    // 5. 200 응답
    return createResponse({ success: true }, 200);
  } catch (error) {
    return handleError(error);
  }
}
```

**책임**:
- 고객 데이터 수집 및 제공
- HMAC 검증
- 30일 이내 처리
- 이메일 발송
- 200 응답

**입력**: Request (POST body)
**출력**: Response (200 OK)
**의존성**: utils/hmac, utils/response, utils/error-handler

#### 4. `extensions/webhook-handlers/utils/hmac.ts` (50줄)
```typescript
// HMAC SHA-256 검증
import crypto from 'crypto';

export function verifyHmac(body: string, hmac: string | null): boolean {
  if (!hmac) return false;

  const secret = process.env.SHOPIFY_API_SECRET;
  if (!secret) {
    throw new Error('SHOPIFY_API_SECRET not found');
  }

  const hash = crypto
    .createHmac('sha256', secret)
    .update(body, 'utf8')
    .digest('base64');

  return hash === hmac;
}
```

**책임**:
- HMAC SHA-256 검증
- Shopify 웹훅 인증

**입력**: body (string), hmac (string)
**출력**: boolean
**의존성**: crypto (Node.js)

#### 5. `extensions/webhook-handlers/utils/response.ts` (50줄)
```typescript
// 표준 응답 포맷
export function createResponse(data: any, status: number = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}
```

**책임**:
- JSON 응답 생성
- Content-Type 헤더 설정

**입력**: data (any), status (number)
**출력**: Response
**의존성**: None

#### 6. `extensions/webhook-handlers/utils/error-handler.ts` (100줄)
```typescript
// 에러 처리
import { createResponse } from './response';

export function handleError(error: unknown): Response {
  console.error('[GDPR Error]', error);

  if (error instanceof Error) {
    return createResponse(
      {
        error: error.message,
        code: 'INTERNAL_ERROR'
      },
      500
    );
  }

  return createResponse(
    {
      error: 'Unknown error',
      code: 'UNKNOWN_ERROR'
    },
    500
  );
}
```

**책임**:
- 에러 로깅
- 에러 응답 생성

**입력**: error (unknown)
**출력**: Response (500)
**의존성**: utils/response

### 모듈 경계
- ✅ **내부**: 웹훅 처리만
- ❌ **외부**: Shopify에서 호출 (독립적)

### 구현 포인트
- **HMAC 검증 필수**: 모든 웹훅에서 첫 번째 단계
- **30일 타임아웃**: customers/data_request (데이터 제공)
- **48시간 타임아웃**: customers/redact, shop/redact (데이터 삭제)
- **200 응답 필수**: 재시도 방지 (Shopify는 200이 아니면 계속 재시도)
- **로그 기록**: 모든 처리 내역 로그 (감사 추적)
- **에러 처리**: 실패해도 200 응답 (로그만 기록)

---

## 모듈 6: Tests

### 목적
단위 테스트, 통합 테스트, E2E 테스트

### 파일 목록

#### 1. `tests/unit/api/client.test.ts` (200줄)
```typescript
// GraphQL 클라이언트 단위 테스트
import { describe, it, expect, vi } from 'vitest';
import { client } from '@/app/api/client';

describe('GraphQL Client', () => {
  it('should create client with correct config', () => {
    expect(client).toBeDefined();
    expect(client.config.apiVersion).toBe('2024-01');
  });

  it('should execute query successfully', async () => {
    const mockData = { products: { edges: [] } };
    vi.spyOn(client, 'query').mockResolvedValue({ data: mockData });

    const result = await client.query({
      query: 'query GetProducts { products { edges { node { id } } } }'
    });

    expect(result.data).toEqual(mockData);
  });

  it('should handle GraphQL errors', async () => {
    const mockError = { errors: [{ message: 'GraphQL Error' }] };
    vi.spyOn(client, 'query').mockRejectedValue(mockError);

    await expect(client.query({ query: '...' })).rejects.toThrow('GraphQL Error');
  });

  it('should retry on network failure', async () => {
    const mockError = new Error('Network Error');
    const mockData = { products: { edges: [] } };

    vi.spyOn(client, 'query')
      .mockRejectedValueOnce(mockError)
      .mockResolvedValueOnce({ data: mockData });

    const result = await client.query({ query: '...' });
    expect(result.data).toEqual(mockData);
  });
});
```

**책임**:
- GraphQL 클라이언트 테스트
- 쿼리 실행 테스트
- 에러 처리 테스트
- 재시도 로직 테스트

**입력**: N/A
**출력**: 테스트 결과
**의존성**: vitest, @/app/api/client

#### 2. `tests/unit/context/AuthContext.test.ts` (200줄)
```typescript
// AuthContext 단위 테스트
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '@/app/context/AuthContext';

describe('AuthContext', () => {
  it('should provide initial auth state', () => {
    const TestComponent = () => {
      const { isAuthenticated } = useAuth();
      return <div>{isAuthenticated ? 'Authenticated' : 'Not Authenticated'}</div>;
    };

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByText('Not Authenticated')).toBeInTheDocument();
  });

  it('should login with token', async () => {
    const TestComponent = () => {
      const { login, isAuthenticated } = useAuth();
      return (
        <div>
          <button onClick={() => login('test-token')}>Login</button>
          <div>{isAuthenticated ? 'Authenticated' : 'Not Authenticated'}</div>
        </div>
      );
    };

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const button = screen.getByText('Login');
    button.click();

    await waitFor(() => {
      expect(screen.getByText('Authenticated')).toBeInTheDocument();
    });
  });

  it('should restore token from localStorage', () => {
    localStorage.setItem('shopify_access_token', 'test-token');

    const TestComponent = () => {
      const { isAuthenticated } = useAuth();
      return <div>{isAuthenticated ? 'Authenticated' : 'Not Authenticated'}</div>;
    };

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByText('Authenticated')).toBeInTheDocument();
  });
});
```

**책임**:
- AuthContext 테스트
- 로그인/로그아웃 테스트
- localStorage 복원 테스트

**입력**: N/A
**출력**: 테스트 결과
**의존성**: vitest, @testing-library/react, @/app/context/AuthContext

#### 3. `tests/integration/graphql-flow.test.ts` (300줄)
```typescript
// GraphQL 전체 흐름 통합 테스트
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { ProductGrid } from '@/app/components/products/ProductGrid';
import { AuthProvider } from '@/app/context/AuthContext';
import { AppProvider } from '@/app/context/AppContext';

describe('GraphQL Flow Integration', () => {
  it('should fetch and display products', async () => {
    // Mock GraphQL response
    const mockProducts = {
      products: {
        edges: [
          {
            node: {
              id: 'gid://shopify/Product/1',
              title: 'Test Product',
              status: 'ACTIVE',
              priceRangeV2: {
                minVariantPrice: {
                  amount: '10.00',
                  currencyCode: 'USD'
                }
              }
            }
          }
        ],
        pageInfo: {
          hasNextPage: false,
          endCursor: null
        }
      }
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockProducts
    });

    render(
      <AuthProvider>
        <AppProvider>
          <ProductGrid />
        </AppProvider>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Test Product')).toBeInTheDocument();
      expect(screen.getByText('$10.00')).toBeInTheDocument();
    });
  });

  it('should handle GraphQL errors gracefully', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('GraphQL Error'));

    render(
      <AuthProvider>
        <AppProvider>
          <ProductGrid />
        </AppProvider>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });

  it('should cache and reuse GraphQL results', async () => {
    const mockProducts = { /* ... */ };
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockProducts
    });
    global.fetch = fetchSpy;

    const { rerender } = render(
      <AuthProvider>
        <AppProvider>
          <ProductGrid />
        </AppProvider>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Test Product')).toBeInTheDocument();
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);

    // Re-render (should use cache)
    rerender(
      <AuthProvider>
        <AppProvider>
          <ProductGrid />
        </AppProvider>
      </AuthProvider>
    );

    // Still only 1 fetch call (cached)
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
```

**책임**:
- GraphQL 전체 흐름 테스트
- 캐싱 테스트
- 에러 처리 테스트

**입력**: N/A
**출력**: 테스트 결과
**의존성**: vitest, @testing-library/react, 모든 컴포넌트

#### 4. `tests/integration/webhooks/customers-redact.test.ts` (250줄)
```typescript
// GDPR 웹훅 통합 테스트
import { describe, it, expect } from 'vitest';
import { customersRedact } from '@/extensions/webhook-handlers/customers-redact';
import crypto from 'crypto';

describe('GDPR Webhooks: customers/redact', () => {
  const generateHmac = (body: string): string => {
    return crypto
      .createHmac('sha256', process.env.SHOPIFY_API_SECRET!)
      .update(body, 'utf8')
      .digest('base64');
  };

  it('should accept valid HMAC', async () => {
    const body = JSON.stringify({
      shop_id: 123,
      customer: { id: 456, email: 'test@example.com' }
    });
    const hmac = generateHmac(body);

    const req = new Request('http://localhost/webhooks/customers/redact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Hmac-Sha256': hmac
      },
      body
    });

    const response = await customersRedact(req);
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data.success).toBe(true);
  });

  it('should reject invalid HMAC', async () => {
    const body = JSON.stringify({
      shop_id: 123,
      customer: { id: 456, email: 'test@example.com' }
    });
    const invalidHmac = 'invalid-hmac';

    const req = new Request('http://localhost/webhooks/customers/redact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Hmac-Sha256': invalidHmac
      },
      body
    });

    const response = await customersRedact(req);
    expect(response.status).toBe(401);

    const data = await response.json();
    expect(data.error).toBe('Invalid HMAC');
  });

  it('should handle malformed payload', async () => {
    const body = 'invalid-json';
    const hmac = generateHmac(body);

    const req = new Request('http://localhost/webhooks/customers/redact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Hmac-Sha256': hmac
      },
      body
    });

    const response = await customersRedact(req);
    expect(response.status).toBe(500);
  });
});
```

**책임**:
- GDPR 웹훅 테스트
- HMAC 검증 테스트
- 에러 처리 테스트

**입력**: N/A
**출력**: 테스트 결과
**의존성**: vitest, @/extensions/webhook-handlers/customers-redact, crypto

### 모듈 경계
- ✅ **내부**: 테스트 실행
- ❌ **외부**: 각 모듈 (독립적)

### 구현 포인트
- **단위 테스트**: Vitest + React Testing Library
- **통합 테스트**: 전체 흐름 검증
- **Mock**: fetch, GraphQL 응답 Mock
- **커버리지**: 90%+ (단위), 70%+ (통합)
- **CI/CD**: GitHub Actions 통합

---

## 모듈 간 의존성 다이어그램

```
┌─────────────────────────────────────────────────┐
│         Pages/Routes (React Router)             │
│  (_index.tsx, products._index.tsx, ...)         │
└──────────────────┬──────────────────────────────┘
                   │ (렌더링)
                   ↓
┌─────────────────────────────────────────────────┐
│           UI Components (Polaris)               │
│  (Layout, ProductGrid, ProductCard, ...)        │
└──────────────────┬──────────────────────────────┘
                   │ (상호작용)
                   ↓
┌─────────────────────────────────────────────────┐
│       State Management (Context, Hooks)         │
│  (AuthContext, AppContext, useGraphQL)          │
└──────────────────┬──────────────────────────────┘
                   │ (데이터 페칭)
                   ↓
┌─────────────────────────────────────────────────┐
│          API Layer (GraphQL Client)             │
│  (client.ts, queries, mutations)                │
└──────────────────┬──────────────────────────────┘
                   │ (GraphQL 요청)
                   ↓
        ┌──────────────────────┐
        │  Shopify Admin API   │
        └──────────────────────┘

┌─────────────────────────────────────────────────┐
│            GDPR Webhooks (독립적)               │
│  (customers-redact, shop-redact, ...)           │
└──────────────────┬──────────────────────────────┘
                   ↑ (Shopify에서 호출)
        ┌──────────────────────┐
        │       Shopify        │
        └──────────────────────┘

┌─────────────────────────────────────────────────┐
│              Tests (전체 검증)                  │
│  (unit, integration, E2E)                       │
└─────────────────────────────────────────────────┘
```

---

## 구현 순서 (병렬 가능)

### 순서 1: API Layer (기초)
**담당**: modular-builder #1
**파일**: client.ts, queries/, mutations/
**예상**: 2-3일
**블로킹**: 다른 모듈이 이것을 기다림

### 순서 2-4: 병렬 (API 완료 후)

#### 순서 2: State Management
**담당**: modular-builder #2
**파일**: context/, hooks/
**예상**: 2-3일
**의존성**: API Layer (client.ts)

#### 순서 3: UI Components
**담당**: modular-builder #3
**파일**: components/
**예상**: 3-4일
**의존성**: State Management (Context, Hooks)

#### 순서 4: GDPR Webhooks (독립적)
**담당**: modular-builder #4
**파일**: webhook-handlers/
**예상**: 2-3일
**의존성**: 없음 (독립적)

### 순서 5: Pages/Routes
**담당**: modular-builder #1 (재사용)
**파일**: routes/
**예상**: 1-2일
**의존성**: UI Components

### 순서 6: Tests
**담당**: test-coverage 에이전트
**파일**: tests/
**예상**: 2-3일
**의존성**: 모든 모듈 완료 후

---

## 파일 크기 제약 검증 (CLAUDE.md: 최대 600줄)

### ✅ 모든 파일 600줄 이하

| 파일 | 라인 수 | 상태 |
|------|---------|------|
| client.ts | 300줄 | ✅ |
| queries/products.ts | 100줄 | ✅ |
| queries/orders.ts | 100줄 | ✅ |
| queries/customers.ts | 100줄 | ✅ |
| mutations/products.ts | 50줄 | ✅ |
| mutations/orders.ts | 50줄 | ✅ |
| context/AuthContext.tsx | 200줄 | ✅ |
| context/AppContext.tsx | 200줄 | ✅ |
| hooks/useGraphQL.ts | 150줄 | ✅ |
| hooks/index.ts | 50줄 | ✅ |
| components/Layout.tsx | 400줄 | ✅ |
| components/products/ProductGrid.tsx | 350줄 | ✅ |
| components/products/ProductCard.tsx | 200줄 | ✅ |
| components/orders/OrderList.tsx | 300줄 | ✅ |
| components/orders/OrderRow.tsx | 150줄 | ✅ |
| components/shared/ErrorBoundary.tsx | 150줄 | ✅ |
| components/shared/LoadingSpinner.tsx | 50줄 | ✅ |
| components/index.ts | 50줄 | ✅ |
| routes/_index.tsx | 300줄 | ✅ |
| routes/products._index.tsx | 150줄 | ✅ |
| routes/orders._index.tsx | 150줄 | ✅ |
| routes/settings.tsx | 200줄 | ✅ |
| webhook-handlers/customers-redact.ts | 200줄 | ✅ |
| webhook-handlers/shop-redact.ts | 150줄 | ✅ |
| webhook-handlers/customers-data-request.ts | 250줄 | ✅ |
| webhook-handlers/utils/hmac.ts | 50줄 | ✅ |
| webhook-handlers/utils/response.ts | 50줄 | ✅ |
| webhook-handlers/utils/error-handler.ts | 100줄 | ✅ |
| tests/unit/api/client.test.ts | 200줄 | ✅ |
| tests/unit/context/AuthContext.test.ts | 200줄 | ✅ |
| tests/integration/graphql-flow.test.ts | 300줄 | ✅ |
| tests/integration/webhooks/customers-redact.test.ts | 250줄 | ✅ |

**총 파일**: 32개
**최대 라인 수**: 400줄 (Layout.tsx)
**제약 준수**: ✅ 모든 파일 600줄 이하

---

## 모듈별 구현 포인트 요약

### API Layer
- GraphQL Client 싱글톤 패턴
- 쿼리 정의: 필요한 필드만 (Over-fetching 방지)
- 에러 변환: GraphQL errors → AppError
- 재시도: 네트워크 실패 시 최대 3회
- 타임아웃: 5초

### State Management
- Context API: AuthContext, AppContext
- localStorage: accessToken 저장
- 캐싱: Map (TTL: 5분)
- Toast: 3초 후 자동 제거

### UI Components
- Polaris Web Components (`<ui-*>` 태그)
- Props 기반 설계 (재사용)
- ErrorBoundary로 감싸기
- 로딩/에러 상태 표시

### Pages/Routes
- React Router v7 파일 기반 라우팅
- `_index.tsx`: 기본 인덱스
- Layout으로 감싸기
- 최소 코드 (컴포넌트 조합만)

### GDPR Webhooks
- HMAC 검증 (모든 웹훅)
- 30일 타임아웃 (data_request)
- 48시간 타임아웃 (redact)
- 200 응답 (재시도 방지)
- 로그 기록 (감사 추적)

### Tests
- 단위 테스트: Vitest + React Testing Library
- 통합 테스트: 전체 흐름 검증
- Mock: fetch, GraphQL 응답
- 커버리지: 90%+ (단위), 70%+ (통합)

---

## 성공 기준

1. ✅ 6개 모듈 정의 (경계 명확)
2. ✅ 32개 파일 목록 (라인 수 포함)
3. ✅ 모듈 간 의존성 다이어그램
4. ✅ 구현 순서 (병렬 가능 표시)
5. ✅ 각 파일 ≤ 600줄 확인
6. ✅ MVP_MODULE_DESIGN.md 작성
7. ⏳ Serena 메모리 저장 (다음 단계)

---

## 다음 단계

### 즉시 실행 (병렬)
4개 modular-builder 에이전트가 동시에:

1. **modular-builder #1**: API Layer 구현 (client.ts, queries, mutations)
2. **modular-builder #2**: State Management 구현 (context, hooks)
3. **modular-builder #3**: UI Components 구현 (components/)
4. **modular-builder #4**: GDPR Webhooks 구현 (webhook-handlers/)

### 순차 실행
5. **modular-builder #1**: Pages/Routes 구현 (routes/)
6. **test-coverage**: Tests 작성 (tests/)
7. **post-task-cleanup**: 코드 정리 및 최적화

---

**생성일**: 2025-11-11
**작성자**: zen-architect
**프로젝트**: Shopify_first (Phase 2 MVP)
