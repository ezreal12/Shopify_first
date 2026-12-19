# Shopify 앱 개발 최종 계획

## 프로젝트 개요
- **프로젝트명**: Shopify_first
- **목표**: Shopify App Store에 앱 등록 및 판매
- **예상 기간**: 6-11주
- **기술**: React Router v7, Polaris Web Components, GraphQL Admin API

## 기술 스택 (2025년 권장)

### 필수 요구사항
- **Node.js**: 18.20+ (필수)
- **Shopify CLI**: 3.80+ (자동 설치)
- **프레임워크**: React Router v7 (공식 권장, 2025년)
- **UI**: Polaris Web Components (2025년 10월부터 권장)
- **API**: GraphQL Admin API (REST는 레거시)

### 주요 패키지
```
@shopify/cli: ^3.80.0+
@shopify/app: latest
@shopify/polaris: latest
@shopify/shopify-app-react-router: latest
@shopify/shopify-api-js: latest
react: ^18.0.0+
react-router-dom: ^7.0.0+
```

## 4단계 타임라인

### Phase 1: 개발 환경 구축 (1주)
1. Node.js 18.20+ 설치 확인
2. Shopify Partner 계정 생성
3. 개발 스토어 생성
4. `npm init @shopify/app@latest` 실행
5. ngrok 또는 localhost 터널 설정
6. `npm run dev` 로컬 개발 서버 시작

### Phase 2: MVP 개발 (4-8주)
1. 핵심 기능 개발 (Polaris + GraphQL)
2. **GDPR 웹훅 3개 구현** (필수! 심사 통과율 60% 영향)
   - customers/redact
   - shop/redact
   - customers/data_request
3. Billing API 구현 (결제 필요 시)
4. 성능 최적화 (Lighthouse 70점+)

### Phase 3: 심사 제출 (1-2주)
1. 개인정보보호정책 및 약관 작성
2. 앱 아이콘 (1200x1200px) 및 스크린샷 3-5개 준비
3. 체크리스트 검증
4. `shopify app deploy` 배포
5. App Store 제출

### Phase 4: 출시 및 마케팅 (지속)
1. 고객 리뷰 모니터링
2. 버그 패치 및 업데이트
3. ASO (App Store Optimization)
4. 외부 채널 마케팅

## 핵심 성공 요소

### 심사 통과 (✅ 필수)
- ✅ GDPR 웹훅 3개 구현 (거절 60% 이상이 이것 때문)
- ✅ 개인정보보호정책 및 약관 작성
- ✅ Lighthouse 점수 70점 이상
- ✅ API 응답 시간 95% < 500ms
- ✅ 크로스 브라우저 테스트

### 수익화 (💰 2025년 혁신)
```
$0-1M 매출: 0% 수수료 (개발자 100%)
$1M 이상: 15% 수수료 (개발자 85%)
```

예상 수익 (1000 사용자):
- Entry ($10/월): 500명 = $5,000
- Mid-tier ($35/월): 400명 = $14,000
- Premium ($100/월): 100명 = $10,000
- **총 월수익**: $29,000 (0% 수수료)

## 즉시 실행 사항

### 이번 주
1. Node.js 18.20+ 설치: `node -v`
2. Shopify Partners 가입: https://partners.shopify.com
3. 개발 스토어 생성
4. CLI 설치: `npm install -g @shopify/cli@latest`
5. 첫 앱 생성: `npm init @shopify/app@latest`

### 터널링 선택
- **ngrok** (권장): Webhooks, OAuth 콜백 필요
  ```bash
  ngrok authtoken [TOKEN]
  npm run dev
  ```
- **localhost**: UI 빠른 테스트
  ```bash
  npm run dev -- --use-localhost
  ```

## 마크다운 파일 위치

### 조사 보고서
- `/docs/REPORTS/INVESTIGATION_SHOPIFY_ENV.md` (55KB, 10섹션) - 개발 환경 상세
- `/docs/REPORTS/INVESTIGATION_SHOPIFY_APP_MARKET.md` (47KB, 7섹션) - 심사 및 판매
- `/INVESTIGATION_SHOPIFY_FRAMEWORKS.md` (14.5KB, 10섹션) - 프레임워크

### 최종 계획
- `/docs/REPORTS/IMPLEMENTATION_PLAN.md` - 4단계 실행 계획 (이 문서)

## 주요 참고 자료
- Shopify CLI: https://shopify.dev/docs/api/shopify-cli
- GraphQL Admin API: https://shopify.dev/docs/api/admin-graphql
- Polaris Design: https://polaris.shopify.com/
- App Store 요구사항: https://shopify.dev/docs/apps/store/requirements

## 검증 체크포인트
- [ ] Node.js 18.20+ 확인
- [ ] Partner 계정 생성
- [ ] 개발 스토어 생성
- [ ] CLI `shopify version` 확인
- [ ] `npm init @shopify/app@latest` 실행 및 `npm run dev` 성공
- [ ] http://localhost:3000 접근 확인
- [ ] Shopify Admin에서 앱 표시 확인

## 다음 단계
프로젝트 구조 파악 및 환경 구축 시작 → `zen-architect` + `modular-builder` 사용