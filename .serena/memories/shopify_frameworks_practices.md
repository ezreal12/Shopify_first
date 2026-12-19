# Shopify 프레임워크 및 베스트 프랙티스

## 핵심 프레임워크

### Hydrogen
- **정의**: React + Remix 기반 헤드리스 커머스 프레임워크
- **주요 특징**: SSR, Edge Delivery, Oxygen 호스팅 최적화
- **성능**: 1초 이내 페이지 로드, 30% 전환율 증가 사례
- **사용 기업**: Allbirds, SKIMS, Gymshark, Good American

### Remix
- **역할**: Shopify 앱 개발 및 Hydrogen의 기반 프레임워크
- **장점**: SSR, 빠른 초기 로드, loader 함수로 서버사이드 데이터 로딩
- **2025 현황**: Shopify 공식 채택 프레임워크

### Polaris
- **유형**: Web Components 기반 디자인 시스템 (2025년 10월 1일 릴리스)
- **통합**: Admin, Checkout, Customer Accounts 전체 통합
- **장점**: 프레임워크 무관, 경량화, 빠른 성능
- **컴포넌트**: Actions, Layout, Selection/Input, Images/Icons, Feedback 등

## API 및 클라이언트

### GraphQL Admin API
- **보안**: X-Shopify-Access-Token 헤더 필수
- **권한**: 필요한 최소 권한만 요청
- **버전 관리**: 연 4회 릴리스

### Storefront API
- **ID 형식**: Base64 인코딩
- **최적화**: 쿼리 깊이 제한, Fragment 활용, 캐싱
- **보안**: Buyer IP 헤더 필수

### 클라이언트 라이브러리
- `@shopify/admin-api-client`: GraphQL/REST 클라이언트 (TypeScript 지원)
- `@shopify/shopify-api`: OAuth, Webhooks 등 통합 기능

## 개발 도구

### Shopify CLI
- **용도**: 로컬 개발, 라이브 프리뷰, 배포
- **CI/CD**: GitHub Actions 통합 지원

### Dawn Theme
- **역할**: 공식 시작 템플릿
- **특징**: Online Store 2.0, 접근성, 성능 최적화

## 성능 최적화

### 필수 요구사항
- **App Store 기준**: Lighthouse 점수 10점 이상 감소 금지
- **전략**: API 호출 최소화, 캐싱, 코드 최적화, 이미지 압축
- **App Extensions**: 네이티브 UI 컴포넌트로 빠른 로딩

## 보안

### 베스트 프랙티스
- **PCI 준수**: Shopify가 카드 정보 처리
- **입력 검증**: DOM 직접 접근 회피, 사용자 입력 인코딩
- **침투 테스트**: 외부 전문가 검증 권장

## CI/CD

### GitHub Actions
- **Hydrogen/Oxygen**: 자동 배포 지원
- **필수 환경 변수**: SHOPIFY_API_KEY, 인증 토큰
- **테마 배포**: GitHub 통합으로 자동화

## 모니터링 & 로깅

### 도구
- **무료**: Shopify Web Performance Dashboard, Google Search Console
- **유료**: ShopStatus ($9.99/월), Pingdom ($14.95/월), Datadog ($15/월)
- **에러 추적**: CatchJS, Sentry, Rollbar
- **활동 로깅**: Logify, Observa

## 공식 샘플

### 템플릿
- **Starter Theme**: Shopify Themes Team 공식 시작점
- **Skeleton Theme**: 모듈화, 유지보수성 중심
- **Hydrogen Demo Store**: hydrogen.shop

### GitHub 리소스
- awesome-shopify: 큐레이팅된 리소스 목록
- 테마/앱 토픽: 커뮤니티 스타터 킷

## 코드 구조

### 모듈화
- **섹션**: 재사용 가능한 페이지 컴포넌트
- **스니펫**: 작은 코드 조각
- **JSON 템플릿**: 드래그 앤 드롭 편집 지원

### 파일 관리
- **최대 크기**: 600줄 (CLAUDE.md 규칙)
- **명명 규칙**: 일관된 파일명, 단일 목적

## 접근성 & SEO

- **ARIA 속성**: 장애인 접근성 개선
- **시맨틱 HTML**: 검색 엔진 최적화
- **서버사이드 렌더링**: 크롤링 가능성 향상
