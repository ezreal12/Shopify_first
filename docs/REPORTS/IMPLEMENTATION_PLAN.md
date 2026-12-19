# Shopify 앱 개발 프로젝트 - 최종 구현 계획

**프로젝트명**: Shopify_first
**작성일**: 2025-11-11
**담당**: Claude Code + Amplifier 에이전트 시스템
**상태**: 계획 완료, 구현 준비 단계

---

## 📋 Executive Summary

본 문서는 Shopify 앱 개발 및 판매를 위한 **완벽한 구현 계획**입니다.
3개 전문 에이전트의 병렬 조사를 통해 수집한 **34+개 웹 소스**와 **최신 2025년 정보**를 기반으로 작성되었습니다.

### 🎯 핵심 목표
- ✅ Shopify 개발 환경 완전 구축
- ✅ Shopify App Store에 앱 등록 및 판매
- ✅ 수익화 및 지속적 성장

### ⏱️ 예상 타임라인
- **1단계 (개발 환경 구축)**: 1주
- **2단계 (MVP 개발)**: 4-8주
- **3단계 (심사 제출)**: 1-2주
- **4단계 (출시 및 마케팅)**: 지속

**총 예상 기간**: 6-11주

---

## 🔧 기술 스택 선정

### 1. **공식 권장 스택** (2025년 기준)

| 레이어 | 기술 | 선택 근거 |
|--------|------|---------|
| **프레임워크** | React Router v7 | Shopify 공식 권장 (2025년) |
| **UI 라이브러리** | Polaris Web Components | 2025년 10월부터 공식 권장 |
| **API** | GraphQL Admin API | REST 레거시화, 효율적 데이터 페칭 |
| **런타임** | Node.js 18.20+ | Shopify CLI 필수 요구사항 |
| **패키지 매니저** | npm (권장) | 안정성 및 호환성 |
| **호스팅** | Shopify Oxygen | 글로벌 엣지 네트워크, 성능 최적화 |
| **CLI** | Shopify CLI 3.80+ | Hot reload, 터널링, 배포 자동화 |

### 2. **대안 스택** (특수한 경우)

- **헤드리스 커머스 필요**: Hydrogen (React + Remix)
- **간단한 테마**: Dawn Theme + Liquid
- **비Node 환경**: Custom API integration

### 3. **의존성 패키지 목록**

```json
{
  "devDependencies": {
    "@shopify/cli": "^3.80.0+",
    "@shopify/app": "latest",
    "@shopify/polaris": "latest"
  },
  "dependencies": {
    "@shopify/shopify-app-react-router": "latest",
    "@shopify/app-bridge-react": "latest",
    "@shopify/shopify-api-js": "latest",
    "react": "^18.0.0+",
    "react-dom": "^18.0.0+",
    "react-router-dom": "^7.0.0+"
  }
}
```

---

## 🚀 단계별 구현 계획

### 📌 1단계: 개발 환경 구축 (1주)

#### 1.1 시스템 준비 (1일)

**필수 항목 확인**:
```bash
# Node.js 버전 확인 (18.20+ 필수)
node -v
npm -v

# Git 설치 확인
git --version
```

**필요시 설치**:
```bash
# macOS (Homebrew 권장)
brew install node git

# Windows (chocolatey)
choco install nodejs git

# Linux (apt)
sudo apt-get install nodejs npm git
```

#### 1.2 Shopify Partner 계정 및 환경 설정 (1-2일)

**계정 준비**:
1. [Shopify Partners](https://partners.shopify.com) 방문
2. 개발자 계정 생성 (무료)
3. 개발 스토어 생성 (Partner Dashboard → Stores → Add store)
4. API 크리덴셜 생성

**필수 정보 수집**:
- Shopify Store URL: `your-store.myshopify.com`
- API Key (공개)
- API Secret (비공개, .env에만 저장)
- Access Token (웹훅 검증용)

#### 1.3 로컬 개발 서버 설정 (1-2일)

**방법 1: ngrok 터널 (권장, Webhooks 필요)**

```bash
# 1. ngrok 가입 및 설치
# https://ngrok.com 방문 후 계정 생성

# 2. ngrok 인증 토큰 설정
ngrok authtoken [YOUR_AUTH_TOKEN]

# 3. Shopify CLI로 자동 처리
npm init @shopify/app@latest
cd [app-name]
npm run dev
```

**방법 2: localhost (빠른 UI 테스트)**

```bash
# CLI 3.80+ 사용
npm init @shopify/app@latest
cd [app-name]
npm run dev -- --use-localhost
```

#### 1.4 첫 번째 프로젝트 생성 (1일)

```bash
# 1. Shopify 앱 프로젝트 생성
npm init @shopify/app@latest

# 2. 프로젝트 폴더 이동
cd my-shopify-app

# 3. 환경 변수 설정
cp .env.example .env

# 4. 개발 서버 시작
npm run dev
```

**자동 생성되는 구조**:
```
my-shopify-app/
├── shopify.app.toml          # 앱 설정
├── .env                      # 환경 변수
├── package.json              # 루트 의존성
├── web/                      # React 앱
│   ├── app/
│   │   ├── routes/           # 페이지
│   │   └── shopify.server.ts
│   └── package.json
└── extensions/               # 확장 기능
```

#### 1.5 개발 환경 검증 (1일)

**확인 사항**:
```bash
# 1. CLI 버전 확인
shopify version

# 2. 로컬 서버 실행 및 접근
# http://localhost:3000 또는 https://localhost:3000

# 3. Shopify Admin 임베드 확인
# Admin → Apps and sales channels → Development 확인

# 4. Hot reload 테스트
# 파일 수정 후 자동 반영 확인
```

### 📌 2단계: MVP 개발 (4-8주)

#### 2.1 핵심 기능 개발 (2-3주)

**Polaris 컴포넌트 활용**:
```javascript
// 예: 기본 레이아웃
import { Page, Card, Layout } from "@shopify/polaris";

export default function App() {
  return (
    <Page title="My App">
      <Layout>
        <Layout.Section>
          <Card title="Getting started">
            <p>Welcome to your Shopify app</p>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
```

**필수 구현 사항**:
1. ✅ Admin UI (Polaris 기반)
2. ✅ GraphQL API 데이터 페칭
3. ✅ 데이터 저장 (Session/Database)
4. ✅ 오류 처리 및 로깅

#### 2.2 GDPR 웹훅 구현 (필수!) (1-2주)

**⚠️ 심사 통과의 핵심 요소**
심사 거절 60% 이상이 GDPR 웹훅 누락으로 발생합니다.

**필수 3개 웹훅**:

```javascript
// 1. customers/redact - 고객 데이터 삭제 요청
// 2. shop/redact - 스토어 데이터 삭제
// 3. customers/data_request - 고객 데이터 요청

// shopify.app.toml에 등록
webhooks:
  - event: "customers/redact"
    handler: "./web/webhooks/customers-redact"
  - event: "shop/redact"
    handler: "./web/webhooks/shop-redact"
  - event: "customers/data_request"
    handler: "./web/webhooks/customers-data-request"
```

#### 2.3 Billing API 구현 (1주, 결제 필요 시)

```javascript
// 월간 구독 요청
const response = await admin.graphql(`
  mutation CreateAppSubscription($input: AppSubscriptionInput!) {
    appSubscriptionCreate(input: $input) {
      appSubscription {
        id
        status
        confirmationUrl
      }
    }
  }
`);
```

#### 2.4 성능 최적화 (1주)

**Lighthouse 점수 목표**: 70점 이상

- Bundle size 최소화
- 이미지 최적화 (WebP)
- API 호출 최적화 (Batch queries)
- 캐싱 전략 구현

### 📌 3단계: 심사 제출 (1-2주)

#### 3.1 심사 전 필수 체크리스트

**법규 준수**:
- ✅ 개인정보보호정책 작성 (GDPR, CCPA)
- ✅ 서비스 약관 작성
- ✅ 앱 이름 및 설명 작성
- ✅ 앱 지원 이메일 설정

**기술 요구사항**:
- ✅ GDPR 웹훅 3개 구현
- ✅ Lighthouse 점수 기준 이상
- ✅ API 응답 시간 95% < 500ms
- ✅ 크로스 브라우저 테스트 완료
- ✅ 모바일 반응형 테스트

**마케팅 자료**:
- ✅ 앱 아이콘 (1200x1200px)
- ✅ 스크린샷 3-5개
- ✅ 데모 비디오 (선택, 권장)

#### 3.2 App Store 제출

```bash
# 1. 앱 배포 (프로덕션)
shopify app deploy

# 2. Partner Dashboard 접속
# Apps → Your apps → [앱명] → Overview

# 3. 리스팅 정보 완성
# - 카테고리 선택
# - 설명 및 스크린샷 업로드
# - 가격 책정 모델 설정

# 4. 심사 신청
# "Submit for review" 버튼 클릭
```

**심사 기간**:
- 공식: 5-10 영업일
- 실제: 1-3주 (수정 요청 포함)

**거절 시 대응**:
- 이메일 검토 및 문제 파악
- 코드 수정
- 재제출

### 📌 4단계: 출시 및 마케팅 (지속)

#### 4.1 출시 후 운영

**주요 활동**:
- ✅ 고객 리뷰 모니터링 및 응답
- ✅ 버그 패치 및 기능 업데이트
- ✅ 사용자 피드백 수집
- ✅ 성능 모니터링

#### 4.2 수익화 전략

**가격 책정** (2025년 기준):
```
Entry-level: $5-15/월
Mid-tier: $20-50/월
Premium: $60-200/월
Enterprise: Custom

Shopify 수수료:
- $0-1M: 0% (개발자 100%)
- $1M+: 15% (개발자 85%)
```

**Example Revenue Projection** (1000 사용자 기준):
- Entry-level: 500 사용자 × $10 = $5,000/월
- Mid-tier: 400 사용자 × $35 = $14,000/월
- Premium: 100 사용자 × $100 = $10,000/월
- **월 수익**: $29,000 (0% 수수료 적용)

#### 4.3 마케팅 및 성장

**App Store 최적화 (ASO)**:
1. 명확한 설명 및 키워드
2. 고화질 스크린샷
3. 긍정적 리뷰 유도
4. 정기적 업데이트

**외부 채널**:
1. Shopify Partners 커뮤니티
2. Product Hunt
3. Indie Hackers
4. Social Media (Twitter, LinkedIn)

---

## 🛡️ 보안 및 성능 가이드

### 보안 Best Practices

**API 키 관리**:
```bash
# ❌ 하지 마세요
const API_KEY = "shppa_...";

# ✅ 하세요
# .env 파일
SHOPIFY_API_KEY=shppa_...
SHOPIFY_API_SECRET=...

# 코드에서 사용
const apiKey = process.env.SHOPIFY_API_KEY;
```

**필수 항목**:
- ✅ 모든 민감 정보는 .env 파일
- ✅ Access Token은 서버사이드에서만 사용
- ✅ HTTPS 필수 (ngrok 자동 지원)
- ✅ CSRF 토큰 검증
- ✅ Rate limiting 구현

### 성능 최적화

**목표**:
- API 응답 시간: 95% < 500ms
- Lighthouse 점수: 70점 이상
- Bundle size: 200KB 이하

**전략**:
1. GraphQL 배치 쿼리
2. 이미지 최적화 (WebP)
3. 코드 스플릿팅
4. 캐싱 활용
5. CDN (Shopify Oxygen)

---

## 📊 성공 메트릭

### 개발 단계 KPI

| 메트릭 | 목표 | 검증 방법 |
|--------|------|---------|
| CLI 설정 시간 | < 30분 | 초기 설정 완료 |
| 첫 배포 | 1주 이내 | shopify app deploy 성공 |
| 심사 제출 | 2주 이내 | App Store 제출 완료 |
| 심사 통과율 | > 90% | 1회 제출 기준 |
| 초기 설치 | 첫 달 100+ | App Store 통계 |

### 출시 후 KPI

| 메트릭 | 목표 (6개월) | 검증 방법 |
|--------|-------------|---------|
| 월간 활성 사용자 | 500+ | Partner Dashboard |
| 평점 | 4.5+ / 5.0 | App Store 리뷰 |
| 월간 수익 | $5,000+ | Shopify Payments |
| 이탈율 | < 5% | 사용자 통계 |

---

## 📚 참고 자료

### 공식 문서
- [Shopify CLI Docs](https://shopify.dev/docs/api/shopify-cli)
- [GraphQL Admin API](https://shopify.dev/docs/api/admin-graphql)
- [Polaris Components](https://polaris.shopify.com/)
- [App Store 요구사항](https://shopify.dev/docs/apps/store/requirements)

### 조사 결과 보고서
- `INVESTIGATION_SHOPIFY_ENV.md` - 개발 환경 상세 가이드
- `INVESTIGATION_SHOPIFY_APP_MARKET.md` - 심사 및 판매 프로세스
- `INVESTIGATION_SHOPIFY_FRAMEWORKS.md` - 프레임워크 및 베스트 프랙티스

### 샘플 프로젝트
- [Shopify CLI Templates](https://github.com/Shopify/cli)
- [Hydrogen Demo Store](https://github.com/Shopify/hydrogen)
- [awesome-shopify](https://github.com/julionc/awesome-shopify)

---

## 📌 다음 단계

### 즉시 실행 (이번 주):
1. ✅ Node.js 18.20+ 설치 및 확인
2. ✅ Shopify Partner 계정 생성
3. ✅ 개발 스토어 생성
4. ✅ `npm init @shopify/app@latest` 실행

### 1주차:
- ✅ 로컬 개발 환경 구축
- ✅ ngrok 또는 localhost 터널 설정
- ✅ 첫 번째 Hello World 앱 실행

### 2-3주차:
- ✅ MVP 기능 개발 시작
- ✅ GDPR 웹훅 구현
- ✅ 기본 UI 레이아웃 작성

### 4-8주차:
- ✅ 핵심 기능 완성
- ✅ 성능 최적화 및 테스트
- ✅ 법규 준수 문서 작성

### 9-10주차:
- ✅ App Store 제출 준비
- ✅ 마케팅 자료 준비
- ✅ 심사 신청

---

## 🎯 성공을 위한 핵심 체크포인트

### Phase 1: 환경 구축 ✅
- [ ] Node.js 18.20+ 확인
- [ ] Shopify Partner 계정 생성
- [ ] CLI 설치 및 `shopify version` 확인
- [ ] 첫 앱 생성 및 `npm run dev` 실행

### Phase 2: 개발 🔨
- [ ] 핵심 기능 구현
- [ ] GDPR 웹훅 3개 구현 ⚠️ **필수**
- [ ] Polaris 컴포넌트 사용
- [ ] 성능 테스트 (Lighthouse 70점+)

### Phase 3: 심사 📋
- [ ] 개인정보보호정책 및 약관 작성
- [ ] 앱 아이콘 및 스크린샷 준비
- [ ] 체크리스트 완료
- [ ] App Store 제출

### Phase 4: 출시 🚀
- [ ] 첫 사용자 획득
- [ ] 리뷰 및 피드백 수집
- [ ] 정기적 업데이트
- [ ] 마케팅 지속

---

**문서 최종 업데이트**: 2025-11-11
**다음 리뷰**: 프로젝트 진행 시 실시간 업데이트