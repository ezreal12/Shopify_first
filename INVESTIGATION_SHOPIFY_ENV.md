# Shopify 개발 환경 구축 조사 결과

**조사일**: 2025-11-11
**목적**: Shopify 앱 개발을 위한 완전한 개발 환경 구축 가이드
**대상 프로젝트**: Shopify_first

---

## 목차
1. [Shopify CLI 설치 및 설정](#1-shopify-cli-설치-및-설정)
2. [Shopify 앱 개발 도구](#2-shopify-앱-개발-도구)
3. [필수 의존성 & 라이브러리](#3-필수-의존성--라이브러리)
4. [로컬 테스트 환경](#4-로컬-테스트-환경)
5. [프로젝트 구조](#5-프로젝트-구조)
6. [API 및 인증](#6-api-및-인증)
7. [개발 워크플로우](#7-개발-워크플로우)
8. [환경 변수 및 보안](#8-환경-변수-및-보안)
9. [주요 CLI 명령어 참고](#9-주요-cli-명령어-참고)
10. [수집한 웹 소스](#10-수집한-웹-소스)

---

## 1. Shopify CLI 설치 및 설정

### 1.1 시스템 요구사항

Shopify CLI를 사용하기 위해서는 다음 소프트웨어가 필수적으로 설치되어 있어야 합니다:

| 항목 | 요구사항 | 설명 |
|------|----------|------|
| **Node.js** | 18.20+, 20.10 이상 | JavaScript 런타임 환경 |
| **패키지 매니저** | npm, Yarn 1.x, pnpm 중 택 1 | 의존성 관리 도구 |
| **Git** | 버전 2.28.0 이상 | 소스 코드 버전 관리 |
| **Shopify CLI** | 최신 버전 | Shopify 앱 개발 CLI 도구 |

**중요**: Node.js 버전이 18.20 미만이면 Shopify CLI가 정상적으로 작동하지 않습니다.

### 1.2 설치 방법

#### macOS (권장: Homebrew)

Homebrew를 사용하면 Ruby, Node.js, Git을 포함한 모든 의존성을 자동으로 설치합니다:

```bash
# Shopify tap 추가 및 CLI 설치
brew tap shopify/shopify && brew install shopify-cli
```

**장점**:
- 모든 의존성 자동 설치
- 버전 관리 용이
- 업데이트 간편 (`brew upgrade shopify-cli`)

#### Windows / Linux

npm을 통한 전역 설치:

```bash
# 전역 설치
npm install -g @shopify/cli@latest

# 또는 pnpm
pnpm install -g @shopify/cli@latest

# 또는 yarn
yarn global add @shopify/cli@latest
```

#### 프로젝트 초기화와 동시에 설치 (권장)

가장 간편한 방법으로, 프로젝트 생성과 동시에 Shopify CLI를 설치합니다:

```bash
npm init @shopify/app@latest
```

이 명령어는:
1. 새 Shopify 앱 프로젝트 생성
2. 필요한 모든 의존성 자동 설치
3. Shopify CLI를 프로젝트에 포함
4. 기본 프로젝트 구조 생성

### 1.3 설치 확인

설치가 완료되면 다음 명령어로 확인:

```bash
shopify version
```

**예상 출력**:
```
3.80.0 (또는 최신 버전)
```

### 1.4 Shopify 계정 연결

CLI를 사용하기 위해서는 Shopify Partner 계정 또는 개발 스토어 계정이 필요합니다:

```bash
shopify login
```

**로그인 프로세스**:
1. 로컬 웹 서버가 시작됩니다
2. 사용자 인증 코드가 표시됩니다
3. 브라우저가 자동으로 열립니다
4. Shopify 계정으로 로그인합니다
5. 인증이 완료되면 CLI가 사용 가능합니다

### 1.5 업데이트

Shopify CLI를 최신 버전으로 업데이트:

```bash
# macOS (Homebrew)
brew upgrade shopify-cli

# npm
npm update -g @shopify/cli

# 프로젝트 내 업데이트
npm update @shopify/cli
```

---

## 2. Shopify 앱 개발 도구

### 2.1 Shopify CLI 주요 기능

Shopify CLI는 다음과 같은 강력한 기능을 제공합니다:

| 기능 | 명령어 | 설명 |
|------|--------|------|
| **앱 생성** | `npm init @shopify/app@latest` | 새 앱 프로젝트 생성 |
| **개발 서버** | `shopify app dev` | 로컬 개발 서버 시작 |
| **테마 개발** | `shopify theme dev` | 테마 개발 서버 (http://127.0.0.1:9292) |
| **앱 배포** | `shopify app deploy` | 프로덕션 환경 배포 |
| **구성 연결** | `shopify app config link` | 앱 구성 연결 |
| **확장 생성** | `shopify app generate extension` | 앱 확장 기능 생성 |

### 2.2 로컬 개발 서버

#### 앱 개발 서버

```bash
shopify app dev
```

**기능**:
- 자동으로 ngrok 터널 생성 (HTTPS)
- Hot Module Replacement (HMR) 지원
- 실시간 코드 변경 반영
- Redux DevTools 통합 (개발 스토어에서만)
- Shopify Admin에 임베딩된 상태로 테스트 가능

**실행 결과**:
```
✓ Dependencies installed
✓ Using ngrok to create a tunnel
✓ Tunnel created: https://abc123.ngrok-free.app
✓ Preview URL: https://admin.shopify.com/store/[your-store]/apps/[app-id]
```

#### 테마 개발 서버

```bash
shopify theme dev
```

**기능**:
- 로컬 개발 테마 서버: `http://127.0.0.1:9292`
- 실시간 CSS 및 섹션 변경 hot reload
- 스토어 데이터로 실시간 테스트
- Liquid 파일 변경 시 전체 페이지 새로고침

### 2.3 Hot Reload 지원

Shopify CLI는 다양한 수준의 hot reload를 지원합니다:

| 파일 유형 | Reload 방식 | 설명 |
|-----------|-------------|------|
| **CSS** | Hot Reload | 페이지 새로고침 없이 즉시 반영 |
| **섹션 파일** | Hot Reload | Shopify 섹션 변경 시 즉시 반영 |
| **React 컴포넌트** | React Fast Refresh | 컴포넌트 상태 유지하며 반영 |
| **Liquid 파일** | 전체 페이지 Reload | 변경 감지 후 자동 새로고침 |
| **서버 코드** | 자동 재시작 | 백엔드 코드 변경 시 서버 재시작 |

**React Fast Refresh**:
- 컴포넌트 상태를 유지하면서 UI 변경 즉시 반영
- 불필요한 전체 새로고침 방지
- 개발 속도 대폭 향상

### 2.4 디버깅 도구

#### Redux DevTools

Shopify CLI는 Redux DevTools를 기본 지원합니다:

**기능**:
- 앱에서 디스패치된 모든 액션 기록
- 액션 재생 및 되돌리기
- 상태 변화 추적
- 액션 디스패치 테스트

**제약**:
- **개발 스토어에서만 사용 가능**
- 프로덕션 환경에서는 비활성화

#### Shopify App Bridge 디버깅

Shopify App Bridge는 앱이 Shopify Admin과 통신하는 방식을 디버깅할 수 있습니다:

```javascript
// 디버그 모드 활성화
import createApp from '@shopify/app-bridge';

const app = createApp({
  apiKey: 'your-api-key',
  host: 'your-host',
  debug: true // 개발 환경에서만 true
});
```

#### 브라우저 개발자 도구

- **Chrome DevTools**: 네트워크 요청, 콘솔 로그, 성능 분석
- **React DevTools**: React 컴포넌트 계층 구조 및 props/state 검사
- **Vue DevTools**: Vue.js 앱인 경우 컴포넌트 검사

### 2.5 터널링 옵션

Shopify 앱은 HTTPS를 필수로 요구하므로, 로컬 개발 시 터널링이 필요합니다.

#### 옵션 1: ngrok (기본 권장)

**설정**:
1. ngrok 계정 생성: https://ngrok.com
2. 인증 토큰 발급
3. CLI에서 인증 토큰 설정:

```bash
# ngrok 인증 토큰 설정
ngrok authtoken [your-auth-token]

# Shopify 앱 개발 시작 (ngrok 자동 사용)
shopify app dev
```

**특징**:
- HTTPS 터널 자동 생성
- Webhooks, OAuth 콜백 완벽 지원
- 외부 서비스 통합 가능
- 무료 플랜: 제한된 동시 연결

**터널 URL 지정**:

```bash
shopify app dev --tunnel-url https://your-custom-url.ngrok-free.app
```

#### 옵션 2: Localhost (CLI 3.80+)

**설정**:

```bash
shopify app dev --use-localhost
```

**특징**:
- mkcert를 사용한 자체 서명 HTTPS 인증서
- 로컬 네트워크 내에서만 접근 가능 (127.0.0.1)
- 외부 인터넷 연결 불필요

**제약사항** (중요):
- ❌ **Webhooks 비호환**
- ❌ **App Proxy 비호환**
- ❌ **Flow Actions 비호환**

**사용 권장 시나리오**:
- UI 개발 및 프론트엔드 테스트
- API 호출이 없는 순수 프론트엔드 작업
- 네트워크가 제한된 환경

#### 옵션 3: Cloudflare Tunnel

ngrok의 대안으로 Cloudflare Tunnel도 사용 가능:

```bash
# Cloudflare Tunnel 설정 후
shopify app dev --tunnel-url https://your-app.trycloudflare.com
```

### 2.6 개발 스토어 연결

Shopify 앱을 테스트하려면 개발 스토어가 필요합니다:

**개발 스토어 생성**:
1. Shopify Partner 대시보드 접속: https://partners.shopify.com
2. "Stores" → "Add store" → "Development store" 선택
3. 스토어 이름 및 기본 설정 입력
4. 개발 스토어 생성 완료

**CLI에서 개발 스토어 선택**:

```bash
shopify app dev
# CLI가 사용 가능한 개발 스토어 목록을 표시
# 원하는 스토어 선택
```

**shopify.app.toml 자동 업데이트**:
- 첫 실행 시 `shopify.app.toml` 파일이 자동으로 생성/업데이트됩니다
- 선택한 개발 스토어의 구성이 반영됩니다

---

## 3. 필수 의존성 & 라이브러리

### 3.1 핵심 패키지

Shopify 앱 개발에 필수적인 npm 패키지:

| 패키지 | 버전 | 용도 | 설치 명령어 |
|--------|------|------|-------------|
| `@shopify/cli` | latest | Shopify CLI 도구 | `npm install -g @shopify/cli@latest` |
| `@shopify/app` | latest | 앱 개발 프레임워크 | 프로젝트 생성 시 자동 설치 |
| `@shopify/polaris` | latest | UI 컴포넌트 라이브러리 | `npm install @shopify/polaris` |
| `@shopify/app-bridge-react` | latest | Shopify Admin 임베딩 | `npm install @shopify/app-bridge-react` |
| `@shopify/shopify-app-react-router` | latest | React Router 기반 앱 (권장) | `npm install @shopify/shopify-app-react-router` |
| `@shopify/shopify-api-js` | latest | GraphQL/REST API 클라이언트 | `npm install @shopify/shopify-api-js` |

### 3.2 Polaris (UI 라이브러리)

#### 2025년 중요 변경사항

**2025년 10월 1일부터**:
- Shopify는 **Polaris Web Components**를 공식 권장합니다
- Polaris React는 **deprecated** (기존 프로젝트 유지보수만 지원)
- 신규 프로젝트는 **Polaris Web Components** 사용 필수

#### Polaris Web Components 설치

```bash
npm install @shopify/polaris
```

**장점**:
- Shopify Admin 디자인 자동 매칭
- 플랫폼 업데이트 시 자동 스타일 갱신
- 유지보수 오버헤드 감소
- 일관된 사용자 경험

#### Polaris 기본 사용 (React Router 기반)

```javascript
import { AppProvider } from '@shopify/polaris';
import '@shopify/polaris/build/esm/styles.css';

function App() {
  return (
    <AppProvider>
      {/* Polaris 컴포넌트 사용 */}
    </AppProvider>
  );
}
```

**주요 컴포넌트**:
- `Page`: 페이지 레이아웃
- `Card`: 콘텐츠 카드
- `Button`: 버튼
- `Form`: 폼 요소
- `Layout`: 레이아웃 구성
- `ResourceList`: 리소스 목록

### 3.3 개발 템플릿 (2025년 기준)

#### React Router (공식 권장)

**현재 Shopify가 공식적으로 권장하는 템플릿**:

```bash
npm init @shopify/app@latest
# 템플릿 선택: React Router
```

**특징**:
- React Router v7 기반
- Remix와 React Router의 통합 버전
- Polaris Web Components 기본 탑재
- Shopify Admin과 완벽한 통합
- 최신 React 생태계 활용

**권장 이유**:
- Shopify가 우선적으로 업데이트 및 지원
- 최신 기능 및 보안 패치 우선 제공
- 커뮤니티 및 공식 문서 풍부

#### Remix (기존 프로젝트 유지보수만)

**주의**: 신규 프로젝트에서는 사용하지 마세요.

```bash
npm init @shopify/app@latest
# 템플릿 선택: Remix (레거시)
```

**사용 시나리오**:
- 기존 Remix 기반 Shopify 앱이 있는 경우
- React Router로 마이그레이션 전 단계

**마이그레이션 가이드**:
- Shopify 공식 문서: [Upgrading from Remix](https://github.com/Shopify/shopify-app-template-react-router/wiki/Upgrading-from-Remix)

#### Node.js + Express + React (커스텀 설정)

완전한 제어가 필요한 경우:

```bash
# 기본 Node.js 앱 생성
npm init @shopify/app@latest
# 템플릿 선택: Node

# 필수 의존성 설치
npm install express react react-dom
```

**패키지 구성**:
- `express`: 백엔드 서버
- `react`, `react-dom`: 프론트엔드 프레임워크
- `@shopify/shopify-api-js`: Shopify API 클라이언트

### 3.4 프로젝트 초기화 예제

#### React Router 템플릿 (권장)

```bash
# 1. 새 프로젝트 생성
npm init @shopify/app@latest

# 프롬프트에 따라 입력:
# - App name: my-shopify-app
# - Template: React Router
# - Package manager: npm

# 2. 프로젝트 디렉토리로 이동
cd my-shopify-app

# 3. 개발 서버 시작
npm run dev
# 또는
shopify app dev
```

#### 필수 의존성 추가 설치

```bash
# Polaris 추가 (프로젝트에 포함되지 않은 경우)
npm install @shopify/polaris @shopify/app-bridge-react

# 개발 의존성
npm install --save-dev @types/react @types/react-dom

# GraphQL 클라이언트 (필요 시)
npm install graphql @apollo/client
```

### 3.5 API 클라이언트 라이브러리

#### @shopify/shopify-api-js

**설치**:

```bash
npm install @shopify/shopify-api-js
```

**기능**:
- OAuth 토큰 생성 (온라인/오프라인)
- GraphQL Admin API 요청
- REST Admin API 요청 (레거시)
- Webhook 관리
- 세션 관리

**기본 사용**:

```javascript
import '@shopify/shopify-api/adapters/node';
import { shopifyApi } from '@shopify/shopify-api';

const shopify = shopifyApi({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET,
  scopes: ['read_products', 'write_products'],
  hostName: 'your-app.ngrok-free.app',
  apiVersion: '2025-01',
  isEmbeddedApp: true,
});

// GraphQL 요청
const client = new shopify.clients.Graphql({ session });
const response = await client.query({
  data: `{
    products(first: 10) {
      edges {
        node {
          id
          title
        }
      }
    }
  }`,
});
```

---

## 4. 로컬 테스트 환경

### 4.1 개발 스토어 생성

Shopify 앱을 테스트하려면 개발 스토어가 필수입니다.

#### 생성 절차

1. **Shopify Partner 계정 생성**:
   - https://partners.shopify.com 접속
   - 계정 생성 (무료)

2. **개발 스토어 생성**:
   - Partner 대시보드 → "Stores" → "Add store"
   - "Development store" 선택
   - 스토어 이름, 로그인 정보, 산업 선택
   - "Save" 클릭

3. **개발 스토어 설정**:
   - 생성된 스토어에 로그인
   - 기본 제품, 컬렉션 등 테스트 데이터 추가 (선택 사항)

#### 개발 스토어 특징

| 특징 | 설명 |
|------|------|
| **무료** | 완전 무료로 사용 가능 |
| **전체 기능** | 프로덕션 스토어와 동일한 기능 |
| **제한** | 실제 결제 처리 불가 (테스트 모드만) |
| **앱 설치** | 개발 중인 앱 무제한 설치/제거 |
| **데이터** | 테스트 제품, 주문, 고객 데이터 생성 가능 |

### 4.2 ngrok 설정

#### 설치 및 인증

```bash
# 1. ngrok 다운로드 (macOS)
brew install ngrok

# 또는 공식 사이트에서 다운로드
# https://ngrok.com/download

# 2. ngrok 계정 생성
# https://dashboard.ngrok.com/signup

# 3. 인증 토큰 확인
# https://dashboard.ngrok.com/get-started/your-authtoken

# 4. 인증 토큰 설정
ngrok authtoken [your-auth-token]
```

#### Shopify CLI와 통합

Shopify CLI는 ngrok을 자동으로 사용합니다:

```bash
# 개발 서버 시작 (ngrok 자동 실행)
shopify app dev

# 출력 예시:
# Using ngrok to create a tunnel
# Tunnel created: https://abc123.ngrok-free.app
```

#### 수동 ngrok 터널 생성

Shopify CLI 없이 ngrok을 수동으로 사용하는 경우:

```bash
# 포트 3000을 외부에 노출
ngrok http 3000

# HTTPS URL 확인:
# Forwarding: https://abc123.ngrok-free.app -> http://localhost:3000
```

**주의**: ngrok이 생성한 HTTPS URL을 Shopify 앱 설정에 등록해야 합니다.

#### ngrok 무료 플랜 제약

| 항목 | 제약 |
|------|------|
| **동시 터널** | 1개 |
| **세션 시간** | 2시간 (재시작 필요) |
| **요청 수** | 제한 없음 |
| **URL 변경** | 재시작 시마다 URL 변경 |

**유료 플랜 권장 상황**:
- 고정 URL 필요 (도메인 설정)
- 동시 여러 프로젝트 개발
- 세션 시간 무제한

### 4.3 대체 터널링 도구

#### Cloudflare Tunnel

**설치**:

```bash
# macOS
brew install cloudflare/cloudflare/cloudflared

# 또는 공식 다운로드
# https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation
```

**사용**:

```bash
# 빠른 터널 생성 (URL 자동 생성)
cloudflared tunnel --url http://localhost:3000

# Shopify CLI와 함께 사용
shopify app dev --tunnel-url https://your-app.trycloudflare.com
```

**장점**:
- 무료
- ngrok보다 빠른 속도
- Cloudflare 네트워크 활용

**단점**:
- URL이 매번 변경 (유료 플랜 필요)
- 설정이 ngrok보다 복잡

#### Serveo (간단한 SSH 터널)

```bash
# 별도 설치 없이 사용 가능
ssh -R 80:localhost:3000 serveo.net
```

**장점**:
- 설치 불필요
- 빠른 설정

**단점**:
- 안정성 낮음
- 프로덕션 사용 비권장

### 4.4 로컬 환경 테스트 워크플로우

#### 기본 테스트 프로세스

```bash
# 1. 개발 서버 시작
shopify app dev

# 2. 개발 스토어 선택 (CLI 프롬프트)
# 예: my-dev-store.myshopify.com

# 3. 앱 설치 URL 접속 (CLI가 자동으로 표시)
# 예: https://admin.shopify.com/store/my-dev-store/apps/[app-id]

# 4. 앱 설치 (개발 스토어에 앱 추가)

# 5. 앱 기능 테스트

# 6. 코드 수정 → 자동 Hot Reload
```

#### 디버깅 팁

**콘솔 로그 확인**:

```bash
# 서버 로그 (터미널)
shopify app dev
# 출력: API 요청, 에러 메시지 등

# 브라우저 콘솔 (Chrome DevTools)
# F12 → Console 탭
# 출력: 클라이언트 사이드 에러, 네트워크 요청
```

**네트워크 요청 추적**:

```bash
# Chrome DevTools → Network 탭
# - API 요청 URL 확인
# - 요청/응답 헤더 확인
# - 응답 데이터 확인
```

**Redux DevTools (개발 스토어에서만)**:

```bash
# 브라우저 확장 설치:
# https://chrome.google.com/webstore (Redux DevTools 검색)

# DevTools → Redux 탭
# - 액션 히스토리 확인
# - 상태 변화 추적
# - 액션 재생/되돌리기
```

#### 테스트 체크리스트

- [ ] 앱이 Shopify Admin에 정상적으로 로드되는가?
- [ ] API 요청이 성공적으로 처리되는가?
- [ ] Polaris 컴포넌트가 올바르게 렌더링되는가?
- [ ] Hot Reload가 정상 작동하는가?
- [ ] Webhooks가 정상적으로 수신되는가? (ngrok 사용 시)
- [ ] 에러 메시지가 적절하게 표시되는가?

---

## 5. 프로젝트 구조

### 5.1 기본 디렉토리 구조

Shopify CLI로 생성한 프로젝트는 다음과 같은 구조를 가집니다:

```
my-shopify-app/
├── shopify.app.toml           # 앱 설정 파일 (앱 레벨 구성)
├── package.json                # 루트 의존성 및 workspaces 관리
├── package-lock.json
├── .env                        # 환경 변수 (민감 정보)
├── .gitignore
├── README.md
│
├── web/                        # 웹 인터페이스 (React Router)
│   ├── package.json            # 웹 앱 의존성
│   ├── vite.config.js          # Vite 빌드 설정
│   ├── index.html
│   ├── app/                    # React Router 앱
│   │   ├── root.tsx            # 루트 컴포넌트
│   │   ├── routes/             # 페이지 라우트
│   │   │   ├── app._index.tsx # 홈 페이지
│   │   │   └── ...
│   │   └── shopify.server.ts  # Shopify 서버 로직
│   └── ...
│
├── extensions/                 # 앱 확장 기능
│   ├── [extension-name]/       # 각 확장 기능별 디렉토리
│   │   ├── shopify.extension.toml  # 확장 기능 설정
│   │   ├── package.json        # 확장 기능 의존성
│   │   └── src/                # 확장 기능 소스 코드
│   └── ...
│
└── [optional directories]
    ├── docs/                   # 문서
    ├── tests/                  # 테스트 파일
    └── ...
```

### 5.2 주요 파일 설명

#### shopify.app.toml

앱 레벨 구성 및 메타데이터를 포함하는 핵심 설정 파일:

```toml
# 앱 기본 정보
name = "my-shopify-app"
client_id = "your-client-id"
scopes = "read_products,write_products"
application_url = "https://your-app.ngrok-free.app"
embedded = true

[access_scopes]
# 필요한 접근 권한 목록
use_legacy_install_flow = false

[auth]
redirect_urls = [
  "https://your-app.ngrok-free.app/auth/callback",
  "https://your-app.ngrok-free.app/auth/shopify/callback",
]

[webhooks]
api_version = "2025-01"

[pos]
embedded = false
```

**주요 속성**:
- `name`: 앱 이름
- `client_id`: Shopify Partner 대시보드에서 발급받은 API 키
- `scopes`: 앱이 요청하는 권한 (쉼표로 구분)
- `application_url`: 앱의 베이스 URL (ngrok 또는 도메인)
- `embedded`: Shopify Admin에 임베딩 여부

**자동 업데이트**:
- `shopify app dev` 첫 실행 시 자동 생성/업데이트
- 개발 스토어 선택 시 `client_id` 자동 설정

#### package.json (루트)

프로젝트 전체 의존성 및 workspace 관리:

```json
{
  "name": "my-shopify-app",
  "version": "1.0.0",
  "private": true,
  "workspaces": [
    "web",
    "extensions/*"
  ],
  "scripts": {
    "dev": "shopify app dev",
    "deploy": "shopify app deploy",
    "build": "shopify app build"
  },
  "devDependencies": {
    "@shopify/cli": "^3.80.0"
  }
}
```

**workspaces**:
- `web/`: 웹 앱 디렉토리
- `extensions/*`: 모든 확장 기능 디렉토리

**npm scripts**:
- `npm run dev`: 개발 서버 시작
- `npm run deploy`: 프로덕션 배포
- `npm run build`: 프로덕션 빌드

#### .env

환경 변수 파일 (민감 정보 포함, **반드시 .gitignore에 추가**):

```env
SHOPIFY_API_KEY=your-api-key
SHOPIFY_API_SECRET=your-api-secret
SCOPES=read_products,write_products
HOST=your-app.ngrok-free.app
```

**주의**:
- `.env` 파일은 절대 Git에 커밋하지 마세요
- `.env.example` 파일을 생성하여 구조만 공유하세요

### 5.3 web/ 디렉토리 (웹 인터페이스)

Shopify Admin에 표시될 웹 인터페이스 코드:

#### 디렉토리 구조 (React Router)

```
web/
├── package.json                # 웹 앱 의존성
├── vite.config.js              # Vite 빌드 설정
├── tsconfig.json               # TypeScript 설정
├── index.html                  # HTML 엔트리
│
├── app/                        # React Router 앱
│   ├── root.tsx                # 루트 컴포넌트 (레이아웃)
│   ├── entry.client.tsx        # 클라이언트 엔트리
│   ├── entry.server.tsx        # 서버 엔트리
│   │
│   ├── routes/                 # 페이지 라우트
│   │   ├── app._index.tsx      # 홈 페이지 (/)
│   │   ├── app.products.tsx    # 제품 목록 (/products)
│   │   └── ...
│   │
│   ├── components/             # 재사용 컴포넌트
│   │   ├── ProductList.tsx
│   │   └── ...
│   │
│   ├── shopify.server.ts       # Shopify 서버 로직
│   └── ...
│
└── public/                     # 정적 파일
    ├── favicon.ico
    └── ...
```

#### 주요 파일

**app/root.tsx** (루트 컴포넌트):

```typescript
import { AppProvider } from '@shopify/polaris';
import '@shopify/polaris/build/esm/styles.css';
import { Outlet } from 'react-router';

export default function App() {
  return (
    <AppProvider>
      <Outlet /> {/* 하위 라우트 렌더링 */}
    </AppProvider>
  );
}
```

**app/routes/app._index.tsx** (홈 페이지):

```typescript
import { Page, Layout, Card, Button } from '@shopify/polaris';

export default function Index() {
  return (
    <Page title="Dashboard">
      <Layout>
        <Layout.Section>
          <Card>
            <p>Welcome to your Shopify app!</p>
            <Button primary>Get Started</Button>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
```

**app/shopify.server.ts** (Shopify 서버 로직):

```typescript
import '@shopify/shopify-api/adapters/node';
import { shopifyApi } from '@shopify/shopify-api';

export const shopify = shopifyApi({
  apiKey: process.env.SHOPIFY_API_KEY!,
  apiSecretKey: process.env.SHOPIFY_API_SECRET!,
  scopes: ['read_products', 'write_products'],
  hostName: process.env.HOST!,
  apiVersion: '2025-01',
  isEmbeddedApp: true,
});
```

### 5.4 extensions/ 디렉토리 (앱 확장 기능)

Shopify 앱은 다양한 확장 기능을 포함할 수 있습니다:

#### 확장 기능 유형

| 유형 | 설명 | 예시 |
|------|------|------|
| **UI Extensions** | Shopify Admin UI 확장 | 커스텀 페이지, 위젯 |
| **Theme Extensions** | 온라인 스토어 테마 확장 | 커스텀 블록, 섹션 |
| **Post-Purchase Extensions** | 구매 후 페이지 확장 | 업셀, 크로스셀 |
| **Checkout UI Extensions** | 체크아웃 페이지 확장 | 커스텀 필드, 배너 |
| **Functions** | 서버리스 함수 | 할인 로직, 배송 계산 |

#### 확장 기능 디렉토리 구조

```
extensions/
├── product-discount/           # 예: 제품 할인 함수
│   ├── shopify.extension.toml  # 확장 설정
│   ├── package.json            # 확장 의존성
│   ├── src/
│   │   ├── index.ts            # 엔트리 파일
│   │   └── ...
│   └── ...
│
└── checkout-ui/                # 예: 체크아웃 UI 확장
    ├── shopify.extension.toml
    ├── package.json
    ├── src/
    │   ├── Checkout.tsx
    │   └── ...
    └── ...
```

#### shopify.extension.toml 예제

```toml
name = "product-discount"
type = "function"
api_version = "2025-01"

[build]
command = "npm run build"
path = "dist/index.js"
```

### 5.5 프로젝트 구조 Best Practices

#### 1. 코드 조직

- **컴포넌트 분리**: 재사용 가능한 컴포넌트는 `components/` 디렉토리에 분리
- **유틸리티 함수**: `utils/` 디렉토리에 공통 함수 모음
- **상수 관리**: `constants/` 디렉토리에 상수 정의
- **타입 정의**: `types/` 디렉토리에 TypeScript 타입 정의

```
web/app/
├── routes/              # 페이지 라우트
├── components/          # 재사용 컴포넌트
├── utils/               # 유틸리티 함수
├── constants/           # 상수
├── types/               # TypeScript 타입
└── shopify.server.ts
```

#### 2. 파일 명명 규칙

- **컴포넌트**: PascalCase (예: `ProductList.tsx`)
- **유틸리티**: camelCase (예: `formatPrice.ts`)
- **상수**: UPPER_SNAKE_CASE (예: `API_ENDPOINTS.ts`)
- **라우트**: kebab-case (예: `app.product-details.tsx`)

#### 3. 의존성 관리

- **루트 `package.json`**: 개발 도구 및 공통 의존성
- **`web/package.json`**: 웹 앱 전용 의존성
- **각 확장 `package.json`**: 확장 기능별 의존성

**중요**: npm workspaces를 활용하여 중복 설치 방지

```bash
# 루트에서 모든 workspaces 의존성 설치
npm install

# 특정 workspace에만 의존성 추가
npm install react --workspace=web
```

---

## 6. API 및 인증

### 6.1 Shopify API 개요

Shopify는 두 가지 주요 API를 제공합니다:

| API | 상태 | 권장 | 용도 |
|-----|------|------|------|
| **GraphQL Admin API** | 최신 | ✅ 권장 | 스토어 관리, 제품/주문/고객 데이터 |
| **REST Admin API** | 레거시 | ⚠️ 유지보수만 | 기존 통합 호환성 유지 |

**중요**: 2024년 10월 1일부터 GraphQL Admin API가 공식 권장 API입니다. 모든 신규 앱과 통합은 GraphQL을 사용해야 합니다.

### 6.2 GraphQL Admin API (권장)

#### 특징

- **강력한 타입 시스템**: 타입 안전성 보장
- **효율적인 데이터 페칭**: 필요한 데이터만 요청
- **단일 엔드포인트**: `/admin/api/2025-01/graphql.json`
- **실시간 업데이트**: Subscriptions 지원

#### API 버전

Shopify API는 분기별로 새 버전을 릴리스합니다:

- **최신 버전** (2025년 1월 기준): `2025-01`
- **지원 기간**: 각 버전은 12개월 동안 지원

**버전 지정**:

```javascript
const shopify = shopifyApi({
  apiVersion: '2025-01', // 최신 버전 사용
  // ...
});
```

#### GraphQL 요청 예제

**제품 목록 조회**:

```javascript
const query = `
  query {
    products(first: 10) {
      edges {
        node {
          id
          title
          descriptionHtml
          priceRangeV2 {
            minVariantPrice {
              amount
              currencyCode
            }
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

const response = await client.query({ data: query });
const products = response.body.data.products.edges.map(edge => edge.node);
```

**제품 생성 (Mutation)**:

```javascript
const mutation = `
  mutation createProduct($input: ProductInput!) {
    productCreate(input: $input) {
      product {
        id
        title
      }
      userErrors {
        field
        message
      }
    }
  }
`;

const variables = {
  input: {
    title: "New Product",
    descriptionHtml: "<p>Product description</p>",
    vendor: "My Store",
  },
};

const response = await client.query({
  data: { query: mutation, variables },
});
```

#### GraphQL 클라이언트 설정

**@shopify/shopify-api-js 사용**:

```javascript
import { shopifyApi } from '@shopify/shopify-api';

const shopify = shopifyApi({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET,
  scopes: ['read_products', 'write_products'],
  hostName: process.env.HOST,
  apiVersion: '2025-01',
  isEmbeddedApp: true,
});

// 세션 객체 (인증 후 생성)
const session = {
  id: 'session-id',
  shop: 'my-store.myshopify.com',
  state: 'state-string',
  isOnline: true,
  accessToken: 'access-token',
};

// GraphQL 클라이언트 생성
const client = new shopify.clients.Graphql({ session });

// 쿼리 실행
const response = await client.query({ data: query });
```

### 6.3 REST Admin API (레거시)

**중요**: 신규 프로젝트에서는 GraphQL 사용을 권장합니다.

#### 엔드포인트 구조

```
https://[store-name].myshopify.com/admin/api/2025-01/[resource].json
```

**예시**:
- 제품 목록: `GET /admin/api/2025-01/products.json`
- 제품 상세: `GET /admin/api/2025-01/products/{product_id}.json`
- 제품 생성: `POST /admin/api/2025-01/products.json`

#### REST 요청 예제

```javascript
import { shopifyApi } from '@shopify/shopify-api';

const shopify = shopifyApi({
  // ... 설정
});

const client = new shopify.clients.Rest({ session });

// GET 요청
const products = await client.get({ path: 'products' });

// POST 요청
const newProduct = await client.post({
  path: 'products',
  data: {
    product: {
      title: 'New Product',
      body_html: '<p>Product description</p>',
      vendor: 'My Store',
    },
  },
});
```

### 6.4 인증 (Authentication)

Shopify 앱은 OAuth 2.0을 사용하여 인증합니다.

#### 인증 흐름

```
1. 사용자가 앱 설치 시작
   ↓
2. Shopify가 앱에 Authorization Code 전달
   ↓
3. 앱이 Authorization Code를 Access Token으로 교환
   ↓
4. Access Token으로 Shopify API 호출
```

#### 토큰 유형

| 토큰 유형 | 만료 | 용도 |
|-----------|------|------|
| **Online Access Token** | 24시간 | 사용자별 작업 (UI 상호작용) |
| **Offline Access Token** | 만료 없음 | 백그라운드 작업 (Webhooks, Cron) |

#### Shopify CLI 자동 인증

Shopify CLI로 생성한 앱은 인증 코드를 자동으로 처리합니다:

```javascript
// web/app/shopify.server.ts
import { shopifyApi } from '@shopify/shopify-api';

export const shopify = shopifyApi({
  apiKey: process.env.SHOPIFY_API_KEY!,
  apiSecretKey: process.env.SHOPIFY_API_SECRET!,
  scopes: ['read_products', 'write_products'],
  hostName: process.env.HOST!,
  apiVersion: '2025-01',
  isEmbeddedApp: true,
});

// 세션 스토리지 (자동 세션 관리)
export const sessionStorage = new shopify.session.MemorySessionStorage();
```

**자동 처리 내용**:
- OAuth 콜백 처리
- Access Token 생성 및 저장
- 세션 관리
- 토큰 갱신

#### 수동 인증 흐름 (고급)

완전한 제어가 필요한 경우:

**1단계: Authorization URL 생성**:

```javascript
const authRoute = await shopify.auth.begin({
  shop: shopify.utils.sanitizeShop('my-store.myshopify.com'),
  callbackPath: '/auth/callback',
  isOnline: true,
});

// 사용자를 authRoute로 리다이렉트
res.redirect(authRoute);
```

**2단계: 콜백 처리 및 토큰 교환**:

```javascript
const callback = await shopify.auth.callback({
  rawRequest: req,
  rawResponse: res,
});

// 세션 저장
await sessionStorage.storeSession(callback.session);

// Access Token
const accessToken = callback.session.accessToken;
```

### 6.5 Access Scopes (접근 권한)

Shopify 앱은 필요한 데이터에만 접근할 수 있도록 권한을 요청해야 합니다.

#### 주요 Scopes

| Scope | 권한 | 용도 |
|-------|------|------|
| `read_products` | 제품 읽기 | 제품 정보 조회 |
| `write_products` | 제품 쓰기 | 제품 생성/수정/삭제 |
| `read_orders` | 주문 읽기 | 주문 정보 조회 |
| `write_orders` | 주문 쓰기 | 주문 생성/수정 |
| `read_customers` | 고객 읽기 | 고객 정보 조회 |
| `write_customers` | 고객 쓰기 | 고객 생성/수정 |
| `read_inventory` | 재고 읽기 | 재고 정보 조회 |
| `write_inventory` | 재고 쓰기 | 재고 업데이트 |
| `read_price_rules` | 할인 읽기 | 할인 규칙 조회 |
| `write_price_rules` | 할인 쓰기 | 할인 규칙 생성/수정 |

**전체 Scopes 목록**: https://shopify.dev/docs/api/usage/access-scopes

#### Scopes 설정

**shopify.app.toml**:

```toml
scopes = "read_products,write_products,read_orders"
```

**코드**:

```javascript
const shopify = shopifyApi({
  scopes: ['read_products', 'write_products', 'read_orders'],
  // ...
});
```

#### Best Practices

1. **최소 권한 원칙**: 앱이 실제로 필요한 권한만 요청
2. **명확한 이유 제공**: 사용자에게 권한이 필요한 이유를 설명
3. **권한 변경 시**: 앱을 재설치하거나 사용자에게 재승인 요청

### 6.6 API 요청 헤더

#### 필수 헤더

| 헤더 | 값 | 설명 |
|------|-----|------|
| `X-Shopify-Access-Token` | Access Token | API 인증 토큰 |
| `Content-Type` | `application/json` | 요청 본문 형식 |

**예시**:

```bash
curl -X GET \
  "https://my-store.myshopify.com/admin/api/2025-01/products.json" \
  -H "X-Shopify-Access-Token: your-access-token" \
  -H "Content-Type: application/json"
```

#### GraphQL 요청

```bash
curl -X POST \
  "https://my-store.myshopify.com/admin/api/2025-01/graphql.json" \
  -H "X-Shopify-Access-Token: your-access-token" \
  -H "Content-Type: application/json" \
  -d '{"query": "{ products(first: 10) { edges { node { id title } } } }"}'
```

### 6.7 API Rate Limits

Shopify API는 요청 속도를 제한합니다:

| 플랜 | GraphQL (비용 기반) | REST (요청 기반) |
|------|---------------------|------------------|
| **Shopify Plus** | 1000 포인트/초 | 40 요청/초 |
| **기타 플랜** | 500 포인트/초 | 20 요청/초 |

#### GraphQL 비용 계산

각 GraphQL 쿼리는 "비용"이 있으며, 복잡한 쿼리는 비용이 높습니다.

**비용 확인**:

```graphql
query {
  products(first: 10) {
    edges {
      node {
        id
        title
      }
    }
  }
}

extensions {
  cost {
    requestedQueryCost
    actualQueryCost
    throttleStatus {
      maximumAvailable
      currentlyAvailable
      restoreRate
    }
  }
}
```

#### Rate Limit 초과 시

**응답 헤더**:
```
X-Shopify-Shop-Api-Call-Limit: 32/40
Retry-After: 2.0
```

**대응 방법**:
1. `Retry-After` 헤더 값만큼 대기
2. 요청 속도 조절 (Throttling)
3. 배치 처리로 요청 수 감소

---

## 7. 개발 워크플로우

### 7.1 프로젝트 시작 (처음부터)

#### 1단계: 환경 설정

```bash
# Node.js 버전 확인 (18.20+ 필수)
node -v

# 패키지 매니저 확인
npm -v

# Git 확인 (2.28.0+ 필수)
git --version
```

#### 2단계: Shopify CLI 설치

```bash
# npm으로 전역 설치
npm install -g @shopify/cli@latest

# 설치 확인
shopify version
```

#### 3단계: Shopify 로그인

```bash
shopify login
# 브라우저가 자동으로 열리고 Shopify Partner 계정으로 로그인
```

#### 4단계: 새 앱 생성

```bash
# 앱 생성 (대화형 프롬프트)
npm init @shopify/app@latest

# 프롬프트 응답 예시:
# App name: my-shopify-app
# Template: React Router (권장)
# Package manager: npm
```

**생성 결과**:
```
✓ Created project directory: my-shopify-app
✓ Installed dependencies
✓ Generated app structure
✓ Created shopify.app.toml
```

#### 5단계: 프로젝트 디렉토리 이동

```bash
cd my-shopify-app
```

#### 6단계: 개발 서버 시작

```bash
npm run dev
# 또는
shopify app dev
```

**CLI 프롬프트**:
1. 개발 스토어 선택 (또는 새로 생성)
2. ngrok 터널 자동 생성
3. `shopify.app.toml` 자동 업데이트

**출력 예시**:
```
✓ Using ngrok to create a tunnel
✓ Tunnel created: https://abc123.ngrok-free.app
✓ Preview URL: https://admin.shopify.com/store/my-dev-store/apps/12345678
```

#### 7단계: 앱 설치

브라우저에서 Preview URL 접속:
```
https://admin.shopify.com/store/my-dev-store/apps/12345678
```

**설치 프로세스**:
1. 앱 권한 확인 (Scopes)
2. "Install" 버튼 클릭
3. 앱이 Shopify Admin에 로드

#### 8단계: 개발 시작

- 코드 수정: `web/app/routes/app._index.tsx`
- 자동 Hot Reload로 변경 사항 즉시 반영

### 7.2 일상적인 개발 워크플로우

#### 개발 서버 시작

```bash
# 프로젝트 디렉토리로 이동
cd my-shopify-app

# 개발 서버 시작
npm run dev
```

#### 코드 수정 → Hot Reload

```typescript
// web/app/routes/app._index.tsx

import { Page, Layout, Card, Button } from '@shopify/polaris';

export default function Index() {
  return (
    <Page title="Dashboard">
      <Layout>
        <Layout.Section>
          <Card>
            <p>Welcome to your Shopify app!</p>
            {/* 버튼 추가 */}
            <Button primary onClick={() => alert('Hello!')}>
              Click Me
            </Button>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}

// 저장 → 브라우저에서 자동 반영 (새로고침 불필요)
```

#### API 호출 추가

```typescript
// web/app/routes/app.products.tsx

import { json } from 'react-router';
import { useLoaderData } from 'react-router';
import { Page, Layout, Card, ResourceList } from '@shopify/polaris';
import { authenticate } from '../shopify.server';

// 서버 사이드 로더 (API 호출)
export async function loader({ request }: { request: Request }) {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(`
    query {
      products(first: 10) {
        edges {
          node {
            id
            title
          }
        }
      }
    }
  `);

  const data = await response.json();
  return json({ products: data.data.products.edges });
}

// 클라이언트 사이드 컴포넌트
export default function Products() {
  const { products } = useLoaderData<typeof loader>();

  return (
    <Page title="Products">
      <Layout>
        <Layout.Section>
          <Card>
            <ResourceList
              items={products}
              renderItem={(product) => (
                <ResourceList.Item id={product.node.id}>
                  {product.node.title}
                </ResourceList.Item>
              )}
            />
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
```

#### 디버깅

**서버 로그 확인** (터미널):
```bash
# shopify app dev 실행 중인 터미널에서 로그 확인
[2025-11-11 10:30:45] GET /api/products 200 45ms
[2025-11-11 10:30:46] GraphQL query executed successfully
```

**브라우저 콘솔** (Chrome DevTools):
```javascript
// F12 → Console 탭
console.log('Products loaded:', products);

// 네트워크 요청 확인
// Network 탭 → GraphQL 요청 클릭 → Preview/Response 확인
```

### 7.3 확장 기능 추가

#### 새 확장 기능 생성

```bash
# 확장 기능 생성 (대화형 프롬프트)
shopify app generate extension

# 프롬프트 응답:
# Extension type: UI Extension
# Extension name: custom-widget
```

**생성 결과**:
```
extensions/custom-widget/
├── shopify.extension.toml
├── package.json
└── src/
    └── index.tsx
```

#### 확장 기능 개발

```typescript
// extensions/custom-widget/src/index.tsx

import { extend, Heading, Text } from '@shopify/ui-extensions-react/admin';

export default extend('Admin::Product::SubscriptionPlan::Add', (root) => {
  root.appendChild(
    root.createComponent(Heading, {}, 'Custom Widget')
  );

  root.appendChild(
    root.createComponent(Text, {}, 'This is a custom UI extension.')
  );
});
```

### 7.4 배포 (Deployment)

#### 프로덕션 빌드

```bash
# 프로덕션 빌드
npm run build
# 또는
shopify app build
```

**빌드 결과**:
- `web/dist/`: 웹 앱 빌드 파일
- `extensions/[name]/dist/`: 확장 기능 빌드 파일

#### 배포

```bash
# Shopify에 배포
npm run deploy
# 또는
shopify app deploy
```

**배포 프로세스**:
1. 프로덕션 빌드 실행
2. 빌드 파일을 Shopify에 업로드
3. `shopify.app.toml` 구성 적용
4. 배포 완료

**배포 후**:
- 개발 스토어에서 테스트
- Shopify Partner 대시보드에서 "Submit for review" 클릭
- Shopify 앱 스토어 심사 대기

### 7.5 버전 관리 (Git)

#### 초기 커밋

```bash
# Git 초기화 (이미 초기화된 경우 건너뛰기)
git init

# .gitignore 확인 (민감 정보 제외)
# 이미 Shopify CLI가 생성한 .gitignore 사용

# 첫 커밋
git add .
git commit -m "Initial commit: Shopify app setup"
```

#### 브랜치 전략

```bash
# 기능 개발 브랜치
git checkout -b feature/product-listing

# 코드 수정 및 커밋
git add .
git commit -m "Add product listing page"

# 메인 브랜치로 병합
git checkout main
git merge feature/product-listing
```

#### 원격 저장소 (GitHub)

```bash
# 원격 저장소 추가
git remote add origin https://github.com/your-username/my-shopify-app.git

# 푸시
git push -u origin main
```

### 7.6 환경 변수 관리

#### 개발 환경 (.env)

```env
SHOPIFY_API_KEY=your-development-api-key
SHOPIFY_API_SECRET=your-development-api-secret
SCOPES=read_products,write_products
HOST=abc123.ngrok-free.app
```

#### 프로덕션 환경 (.env.production)

```env
SHOPIFY_API_KEY=your-production-api-key
SHOPIFY_API_SECRET=your-production-api-secret
SCOPES=read_products,write_products
HOST=your-app.example.com
```

**중요**:
- `.env` 파일은 Git에 커밋하지 마세요
- `.env.example` 파일로 구조만 공유:

```env
# .env.example
SHOPIFY_API_KEY=
SHOPIFY_API_SECRET=
SCOPES=read_products,write_products
HOST=
```

### 7.7 테스트

#### 수동 테스트

1. **기능 테스트**: 각 기능이 의도대로 작동하는지 확인
2. **UI 테스트**: Polaris 컴포넌트가 올바르게 렌더링되는지 확인
3. **API 테스트**: GraphQL/REST 요청이 성공적으로 처리되는지 확인
4. **에러 처리**: 에러 상황에서 적절한 메시지가 표시되는지 확인

#### 자동화 테스트 (고급)

**Jest + React Testing Library**:

```bash
# 테스트 라이브러리 설치
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
```

**테스트 파일 예시**:

```typescript
// web/app/routes/__tests__/app._index.test.tsx

import { render, screen } from '@testing-library/react';
import Index from '../app._index';

test('renders welcome message', () => {
  render(<Index />);
  const element = screen.getByText(/Welcome to your Shopify app/i);
  expect(element).toBeInTheDocument();
});
```

---

## 8. 환경 변수 및 보안

### 8.1 환경 변수 설정

#### .env 파일 구조

```env
# Shopify API 자격 증명
SHOPIFY_API_KEY=your-api-key
SHOPIFY_API_SECRET=your-api-secret

# 앱 권한
SCOPES=read_products,write_products,read_orders

# 호스트 URL (ngrok 또는 도메인)
HOST=abc123.ngrok-free.app

# 데이터베이스 (선택 사항)
DATABASE_URL=postgresql://localhost:5432/mydb

# 세션 스토리지 (선택 사항)
SESSION_SECRET=random-secret-string
```

#### 환경 변수 로드

**Node.js (dotenv)**:

```bash
# dotenv 설치
npm install dotenv
```

```javascript
// 앱 엔트리에서 로드
import 'dotenv/config';

// 사용
const apiKey = process.env.SHOPIFY_API_KEY;
```

**Vite (자동 지원)**:

Vite는 `.env` 파일을 자동으로 로드합니다:

```javascript
// 클라이언트 사이드에서 사용 (VITE_ 접두사 필요)
const apiKey = import.meta.env.VITE_SHOPIFY_API_KEY;
```

**주의**: 클라이언트 사이드에서는 민감 정보를 노출하지 마세요.

### 8.2 보안 Best Practices

#### 1. API 자격 증명 보호

- ✅ `.env` 파일 사용
- ✅ `.env`를 `.gitignore`에 추가
- ✅ 프로덕션 환경 변수는 호스팅 플랫폼에서 관리 (예: Heroku, Vercel)
- ❌ 코드에 하드코딩 금지
- ❌ 클라이언트 사이드에 노출 금지

#### 2. Access Token 보안

- ✅ 서버 사이드에서만 사용
- ✅ HTTPS 연결 필수
- ✅ 토큰 만료 관리 (Online Access Token)
- ❌ 클라이언트 사이드 JavaScript에 포함 금지
- ❌ 로그에 토큰 출력 금지

#### 3. Scopes 최소화

```javascript
// ❌ 나쁜 예: 불필요한 권한 요청
scopes: ['read_products', 'write_products', 'read_customers', 'write_customers', 'read_orders']

// ✅ 좋은 예: 필요한 권한만 요청
scopes: ['read_products', 'write_products']
```

#### 4. CSRF 보호

Shopify CLI는 자동으로 CSRF 토큰을 처리하지만, 커스텀 폼은 수동으로 보호해야 합니다:

```typescript
// React Router 폼 (자동 CSRF 보호)
import { Form } from 'react-router';

<Form method="post">
  {/* CSRF 토큰 자동 포함 */}
  <input type="text" name="productName" />
  <button type="submit">Submit</button>
</Form>
```

#### 5. 입력 검증

```typescript
// 서버 사이드 검증 (필수)
export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const productName = formData.get('productName');

  // 검증
  if (!productName || productName.length < 3) {
    return json({ error: 'Product name must be at least 3 characters' }, { status: 400 });
  }

  // API 호출
  // ...
}
```

### 8.3 2025 Best Practices

#### 재사용 가능한 액세스 토큰

**문제**: 매번 OAuth 흐름을 반복하는 것은 비효율적

**해결**: 환경 변수로 액세스 토큰 관리

```env
# .env
SHOPIFY_ACCESS_TOKEN=your_access_token_here
```

```javascript
// 토큰 재사용
const client = new shopify.clients.Graphql({
  session: {
    shop: 'my-store.myshopify.com',
    accessToken: process.env.SHOPIFY_ACCESS_TOKEN,
  },
});
```

**효과**: 수동 자격 증명 입력 최대 35% 감소

#### 환경별 설정 분리

```bash
# 개발 환경
.env.development

# 스테이징 환경
.env.staging

# 프로덕션 환경
.env.production
```

**로드**:

```javascript
import dotenv from 'dotenv';

const env = process.env.NODE_ENV || 'development';
dotenv.config({ path: `.env.${env}` });
```

### 8.4 .gitignore 설정

Shopify CLI가 생성한 `.gitignore`는 기본적으로 민감 정보를 제외합니다:

```gitignore
# 환경 변수
.env
.env.local
.env.*.local

# 의존성
node_modules/
web/node_modules/
extensions/*/node_modules/

# 빌드 파일
dist/
build/
.cache/

# 로그
*.log
npm-debug.log*

# 운영 체제
.DS_Store
Thumbs.db
```

---

## 9. 주요 CLI 명령어 참고

### 9.1 앱 관리

| 명령어 | 설명 | 예시 |
|--------|------|------|
| `shopify version` | CLI 버전 확인 | `shopify version` |
| `shopify login` | Shopify 로그인 | `shopify login` |
| `shopify logout` | Shopify 로그아웃 | `shopify logout` |
| `shopify whoami` | 현재 로그인 정보 확인 | `shopify whoami` |

### 9.2 앱 개발

| 명령어 | 설명 | 예시 |
|--------|------|------|
| `npm init @shopify/app@latest` | 새 앱 생성 | `npm init @shopify/app@latest` |
| `shopify app dev` | 개발 서버 시작 | `shopify app dev` |
| `shopify app dev --use-localhost` | localhost 사용 | `shopify app dev --use-localhost` |
| `shopify app dev --tunnel-url [URL]` | 커스텀 터널 URL | `shopify app dev --tunnel-url https://abc.ngrok-free.app` |
| `shopify app build` | 프로덕션 빌드 | `shopify app build` |
| `shopify app deploy` | 프로덕션 배포 | `shopify app deploy` |
| `shopify app config link` | 앱 구성 연결 | `shopify app config link` |
| `shopify app info` | 앱 정보 확인 | `shopify app info` |

### 9.3 확장 기능

| 명령어 | 설명 | 예시 |
|--------|------|------|
| `shopify app generate extension` | 새 확장 생성 | `shopify app generate extension` |
| `shopify app extension build` | 확장 빌드 | `shopify app extension build` |

### 9.4 테마 개발

| 명령어 | 설명 | 예시 |
|--------|------|------|
| `shopify theme dev` | 테마 개발 서버 | `shopify theme dev` |
| `shopify theme push` | 테마 업로드 | `shopify theme push` |
| `shopify theme pull` | 테마 다운로드 | `shopify theme pull` |
| `shopify theme list` | 테마 목록 | `shopify theme list` |

### 9.5 유용한 플래그

| 플래그 | 설명 | 예시 |
|--------|------|------|
| `--help` | 도움말 표시 | `shopify app dev --help` |
| `--verbose` | 상세 로그 출력 | `shopify app dev --verbose` |
| `--reset` | 구성 초기화 | `shopify app dev --reset` |
| `--no-update` | 자동 업데이트 비활성화 | `shopify app dev --no-update` |

### 9.6 npm Scripts (권장)

**package.json**:

```json
{
  "scripts": {
    "dev": "shopify app dev",
    "dev:localhost": "shopify app dev --use-localhost",
    "build": "shopify app build",
    "deploy": "shopify app deploy",
    "info": "shopify app info",
    "generate": "shopify app generate extension"
  }
}
```

**사용**:

```bash
npm run dev           # 개발 서버
npm run build         # 빌드
npm run deploy        # 배포
npm run info          # 앱 정보
npm run generate      # 확장 생성
```

---

## 10. 수집한 웹 소스

### 공식 문서

1. **Shopify CLI 공식 문서**
   https://shopify.dev/docs/api/shopify-cli

2. **Shopify 앱 개발 가이드**
   https://shopify.dev/docs/apps/build

3. **GraphQL Admin API 참조**
   https://shopify.dev/docs/api/admin-graphql

4. **REST Admin API 참조** (레거시)
   https://shopify.dev/docs/api/admin-rest

5. **Access Scopes 목록**
   https://shopify.dev/docs/api/usage/access-scopes

6. **App Structure 가이드**
   https://shopify.dev/docs/apps/build/cli-for-apps/app-structure

7. **Authentication and Authorization**
   https://shopify.dev/docs/apps/build/authentication-authorization

8. **Networking Options (ngrok, localhost)**
   https://shopify.dev/docs/apps/build/cli-for-apps/networking-options

9. **Polaris 디자인 시스템**
   https://polaris.shopify.com

10. **Shopify App Bridge**
    https://shopify.dev/docs/api/app-bridge

### GitHub 저장소

11. **Shopify/cli (공식 CLI 소스)**
    https://github.com/Shopify/cli

12. **Shopify/shopify-app-template-react-router (React Router 템플릿)**
    https://github.com/Shopify/shopify-app-template-react-router

13. **Shopify/shopify-app-template-remix (Remix 템플릿, 레거시)**
    https://github.com/Shopify/shopify-app-template-remix

14. **Shopify/shopify-app-template-node (Node.js 템플릿)**
    https://github.com/Shopify/shopify-app-template-node

15. **Shopify/shopify-api-js (API 클라이언트 라이브러리)**
    https://github.com/Shopify/shopify-api-js

16. **Shopify/polaris-react (Polaris React, deprecated)**
    https://github.com/Shopify/polaris-react

### npm 패키지

17. **@shopify/cli**
    https://www.npmjs.com/package/@shopify/cli

18. **@shopify/polaris**
    https://www.npmjs.com/package/@shopify/polaris

19. **@shopify/app-bridge-react**
    https://www.npmjs.com/package/@shopify/app-bridge-react

20. **@shopify/shopify-app-react-router**
    https://www.npmjs.com/package/@shopify/shopify-app-react-router

21. **@shopify/shopify-app-remix**
    https://www.npmjs.com/package/@shopify/shopify-app-remix

22. **@shopify/cli-kit**
    https://www.npmjs.com/package/@shopify/cli-kit

### 커뮤니티 및 튜토리얼

23. **Shopify Partner 커뮤니티**
    https://community.shopify.com/c/shopify-apps/bd-p/shopify-applications

24. **Shopify 개발자 체인지로그**
    https://shopify.dev/changelog

25. **Create your first Shopify App! (워크숍)**
    https://workshops.shopify.dev/workshops/getting-started-apps

26. **Building a Shopify App with Node and React [Updated 2025]**
    https://ecommerce.folio3.com/blog/building-a-shopify-app/

27. **Best Practices for Shopify App Development in 2025**
    https://oyelabs.com/best-practices-for-shopify-app-development/

28. **How to Install Shopify CLI for Effortless Theme and App Development**
    https://www.hulkapps.com/blogs/shopify-hub/the-ultimate-guide-on-how-to-install-shopify-cli-for-effortless-theme-and-app-development

29. **Using Ngrok to Test Your Shopify App Locally**
    https://ecommbright.com/using-ngrok-to-test-shopify-app-locally/

30. **Setting Up Shopify Polaris with Next.js**
    https://medium.com/@0xDayton/setting-up-shopify-polaris-with-next-js-a-step-by-step-guide-8163771ee37b

### 도구 및 서비스

31. **ngrok 공식 사이트**
    https://ngrok.com

32. **Cloudflare Tunnel 설치 가이드**
    https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation

33. **Shopify Partner 대시보드**
    https://partners.shopify.com

34. **Redux DevTools 확장**
    https://chrome.google.com/webstore (Redux DevTools 검색)

---

## 결론

이 조사 결과는 Shopify 앱 개발을 위한 완전한 개발 환경 구축을 위한 포괄적인 가이드를 제공합니다.

### 핵심 요약

1. **Shopify CLI 3.80+**: Node.js 18.20+, npm/yarn/pnpm 필수
2. **React Router 템플릿**: 2025년 공식 권장 (Remix 대체)
3. **Polaris Web Components**: 2025년 10월부터 공식 UI 라이브러리
4. **GraphQL Admin API**: REST 대신 GraphQL 사용 필수 (2024.10.01부터)
5. **ngrok 터널링**: 로컬 개발 시 HTTPS 필수 (Webhooks 지원)
6. **Access Scopes**: 최소 권한 원칙 준수
7. **환경 변수 관리**: `.env` 파일로 민감 정보 보호

### 다음 단계

1. **Shopify CLI 설치**: `npm install -g @shopify/cli@latest`
2. **새 앱 생성**: `npm init @shopify/app@latest`
3. **개발 서버 시작**: `shopify app dev`
4. **첫 기능 개발**: 제품 목록 페이지 구현
5. **배포 및 테스트**: 개발 스토어에서 테스트

### 참고사항

- 이 문서는 2025년 11월 11일 기준 최신 정보입니다.
- Shopify API는 분기별로 업데이트되므로, 공식 문서를 주기적으로 확인하세요.
- 질문이나 문제가 있으면 Shopify Partner 커뮤니티를 활용하세요.

---

**작성자**: Claude Code (Anthropic)
**프로젝트**: Shopify_first
**문서 버전**: 1.0
**최종 업데이트**: 2025-11-11
