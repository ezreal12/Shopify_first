# Shopify 앱 성능 목표 & 최적화 전략

## 📊 성능 목표 (KPI)

### Lighthouse 점수
- **목표**: 70점 이상 (App Store 요구사항)
- **권장**: 80점 이상
- **측정 도구**: Lighthouse CI, Google PageSpeed Insights

### Core Web Vitals
```
LCP (Largest Contentful Paint): < 2.5초 (Shopify 요구: < 3초)
FID (First Input Delay): < 100ms (Shopify 요구: < 300ms)
CLS (Cumulative Layout Shift): < 0.1 (Shopify 요구: < 0.25)
TTFB (Time to First Byte): < 600ms
```

### API 응답 시간
```
P50: < 200ms
P95: < 400ms
P99: < 500ms
웹훅 처리: < 30초
```

### 번들 크기
```
JavaScript: < 150KB (gzip)
CSS: < 50KB (gzip)
Total: < 200KB (gzip)
```

---

## 🎯 최적화 전략 (우선순위)

### 1순위 (필수)

#### 1.1 코드 스플리팅 (React Router v7)
- 라우트별로 번들 분할
- Suspense 경계 설정
- 초기 번들 크기 50% 감소 기대
- 예상 시간: 3-5시간

#### 1.2 GraphQL 배치 쿼리
- 여러 쿼리를 하나로 통합
- API 요청 70% 감소
- 예상 시간: 8-12시간

#### 1.3 Polaris 트리 쉐이킹
- 불필요한 컴포넌트 제거
- 필드 제한으로 import 최소화
- 번들 크기 20% 추가 감소
- 예상 시간: 1-2시간

#### 1.4 이미지 최적화
- WebP 포맷 + Fallback
- Lazy loading 적용
- 반응형 이미지 (srcSet)
- 로드 시간 30% 감소
- 예상 시간: 2-3시간

### 2순위 (권장)

- GraphQL 결과 캐싱: API 호출 50% 감소 (TTL 기반)
- React.memo & useMemo/useCallback: 리렌더 최소화 (성능 큰 컴포넌트)
- Pagination: 초기 로드 80% 빨라짐 (첫 페이지만)
- 캐싱 헤더: 브라우저/CDN 캐싱 (max-age 설정)

### 3순위 (선택)

- 고급 캐싱 전략 (LRU, 캐시 무효화)
- 서비스 워커 (오프라인 지원)
- 가상화 (1000+ 리스트 렌더링)

---

## 📋 구현 체크리스트

### Phase 1: 개발 중
- [ ] React Router 코드 스플리팅
- [ ] Polaris 임포트 최적화
- [ ] WebP 이미지 포맷
- [ ] Lazy loading 구현
- [ ] GraphQL 배치 쿼리

### Phase 2: 빌드 전
- [ ] 번들 크기 분석 (< 200KB)
- [ ] Lighthouse 테스트 (> 70점)
- [ ] Core Web Vitals 확인
- [ ] 캐싱 헤더 설정
- [ ] API 응답 시간 측정

### Phase 3: 배포 후
- [ ] Google Analytics 연동 (Web Vitals)
- [ ] Sentry/Datadog 설정 (선택)
- [ ] 성능 대시보드 모니터링 (주 1회)
- [ ] 성능 저하 감지 & 알림

---

## 🛠️ 측정 방법

### Lighthouse CI
```bash
npm install -D @lhci/cli@~0.8.0
lhci autorun
```

### 번들 크기
```bash
npm run build
npm run analyze  # 번들 분석기
```

### Web Vitals (프로덕션)
```typescript
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';
getCLS(console.log);
getFID(console.log);
getLCP(console.log);
// ... 등
```

---

## 📊 기대 효과

- ✅ Lighthouse 70점 이상 (App Store 통과)
- ✅ 초기 로드 시간 50-80% 단축
- ✅ 사용자 경험 개선
- ✅ SEO 순위 상승
- ✅ 전환율 향상 (평균 30%)

---

## 📁 관련 문서

- `/docs/REPORTS/DESIGN_REPORTS.md` - 상세 설계 보고서
- `/docs/REPORTS/IMPLEMENTATION_PLAN.md` - 전체 구현 계획
