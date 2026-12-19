# Shopify 앱 개발 및 판매 프로세스 - 핵심 정보

## 1. Shopify App Marketplace 개요

### 통계 (2025년 1월)
- 총 앱 수: 12,320개
- 등록 파트너: 40,556명
- 주요 카테고리: Shipping Labels, Analytics, Discounts, Product Reviews, SEO, Popups

### 앱 유형
1. **Public Apps**: App Store 등록, Billing API 수익화
2. **Custom Apps**: 특정 클라이언트용 맞춤형 솔루션

## 2. 개발 절차

### Partner 계정 생성
1. shopify.com에서 무료 계정 생성
2. partners.shopify.com에서 Partner 계정 전환
3. 무료, 무제한 개발 스토어 생성 가능

### 개발 스토어 설정
- Partner Dashboard > Stores > Create development store
- 국가/지역 선택 (배송 요금 설정용)
- 개발 및 테스트 전용 (실제 거래 불가)

### 앱 등록
```bash
# Shopify CLI로 앱 생성 및 자동 등록
shopify app create node
```

### 필수 정보
1. **법적 문서**: 개인정보보호정책, 서비스 약관, 지원 정책
2. **GDPR 웹훅** (필수):
   - customers/redact
   - shop/redact
   - customers/data_request
3. **앱 리스팅**: 제목, 설명, 아이콘, 스크린샷

## 3. App Store 심사 기준

### 심사 소요 시간
- 공식: 5-10 영업일
- 실제: 1-3주 (수정 요청 포함)

### 승인 요구사항

**기술적 요구사항**:
- OAuth, 웹훅 올바른 구현
- API 응답 시간: 95% 요청이 500ms 이내
- 스토어 성능 영향: Lighthouse 점수 10% 이하 감소
- GDPR 웹훅 3개 필수 구현 ⚠️
- Shopify Billing API 필수 사용 (결제 기능 있는 경우)

**디자인 표준**:
- Polaris Design System 준수
- 크로스 디바이스 호환성 (데스크톱, 태블릿, 모바일)

**규정 준수**:
- GDPR, CCPA, CPRA, Colorado Privacy Act, Virginia's Consumer Data Protection Act
- Shopify Partner Program Agreement, Acceptable Use Policy

### 주요 거절 사유
1. GDPR 웹훅 누락 (60% 이상)
2. 결제 시스템 문제 (외부 결제 게이트웨이 사용)
3. 보안 취약점 (보안 헤더 누락, 제3자 쿠키 의존)
4. 버그 및 기능 문제
5. 콘텐츠 정책 위반

## 4. 수익화 모델

### 가격 책정 모델
1. **Freemium**: 기본 무료 + 유료 고급 기능
2. **Subscription**: 월간/연간 구독 ($9.99-$200+/월)
3. **Pay-Per-Use**: 사용량 기반 (Cap 설정 가능)
4. **One-Time Fee**: 일회성 구매

### 수수료 구조 (2025년)
```
첫 $1,000,000 USD (연간): 0% 수수료 (개발자 100%)
$1,000,000 USD 초과분: 15% 수수료 (개발자 85%)
```

### 정산
- 빈도: 월 2회 (1일, 15일)
- 방법: PayPal 또는 은행 송금
- 최소 금액: $25 이상

### Billing API 리소스
- `appSubscriptionCreate`: 구독 생성
- `appPurchaseOneTimeCreate`: 일회성 구매
- `appUsageRecordCreate`: 사용량 청구

## 5. 배포 및 업데이트

### 버전 관리
```bash
# 버전 생성 (릴리스 없이)
shopify app deploy --no-release

# 버전 생성 및 릴리스
shopify app deploy

# 특정 버전 릴리스
shopify app release --version=1.2.3
```

### 릴리스 프로세스
- 현재 활성 버전을 새 버전으로 교체
- 업그레이드 완료까지 수 분 소요
- 롤백 가능 (이전 버전으로 즉시 전환)

### API 버전 관리
- 빈도: 분기별 (1월, 4월, 7월, 10월)
- 지원 기간: 최소 12개월
- 중복 지원: 9개월 겹침
- 형식: YYYY-MM (예: 2025-01)

## 6. 마케팅 및 홍보

### App Store Optimization (ASO)

**키워드 최적화**:
- 롱테일 키워드 타겟팅 (예: "Shopify abandoned cart recovery")
- 앱 제목에 주요 키워드 포함 (최대 50자)
- 상세 설명 최적화 (최대 4,000자)

**시각 자료**:
- 앱 아이콘: 512x512px PNG
- 스크린샷: 최소 3개, 최대 10개 (1920x1080px)
- 데모 비디오: 30-60초 (권장)

### 고객 리뷰 관리
- 긍정적 리뷰: 24-48시간 내 응답
- 부정적 리뷰: 24시간 내 즉시 응답
- 리뷰 수집 타이밍: 앱 설치 7-30일 후

### 외부 마케팅 채널
1. 콘텐츠 마케팅: 블로그, SEO
2. 소셜 미디어: Twitter, LinkedIn, Facebook, Instagram
3. 이메일 마케팅: 온보딩, 교육, 프로모션
4. 파트너십: Shopify Experts, 인플루언서
5. 유료 광고: Google Ads, Facebook Ads

### 주요 KPI
- Visibility: 검색 순위, 임프레션
- Conversion: 전환율, 클릭률
- Engagement: 평균 평점, 리뷰 수
- Retention: 활성 사용자 수, 이탈률

## 핵심 성공 요소
1. ✅ 명확한 가치 제안
2. ✅ 철저한 GDPR 준수 (웹훅 3개 필수)
3. ✅ 우수한 사용자 경험 (Polaris Design System)
4. ✅ 효과적인 ASO 전략
5. ✅ 지속적인 개선 및 고객 지원

## 유용한 도구
- Shopify CLI: 개발 및 배포
- Polaris Design System: UI/UX 가이드라인
- Shopify.dev: 공식 개발자 문서
- Partner Dashboard: 앱 관리 및 분석
- Sensor Tower, MobileAction: ASO 도구

## 참고 문서 경로
상세 조사 보고서: `docs/REPORTS/INVESTIGATION_SHOPIFY_APP_MARKET.md`
