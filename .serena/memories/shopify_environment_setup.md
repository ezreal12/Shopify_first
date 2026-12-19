# Shopify 개발 환경 설정 정보

## 1. Shopify CLI 설치 요구사항
- **Node.js**: 버전 18.20+, 20.10 이상 필수
- **패키지 매니저**: npm, Yarn 1.x, 또는 pnpm
- **Git**: 버전 2.28.0 이상
- **Shopify CLI 최신 버전**: @shopify/cli (npm을 통해 설치)

## 2. 설치 방법
### macOS
```bash
brew tap shopify/shopify && brew install shopify-cli
```

### Windows/Linux
```bash
npm install -g @shopify/cli@latest
# 또는
npm init @shopify/app@latest
```

### 설치 확인
```bash
shopify version
```

## 3. 개발 템플릿 (2025년 기준)
- **React Router**: 현재 공식 권장 템플릿 (Remix 대체)
- **특징**: Polaris Web Components 기본 탑재, Shopify admin 디자인 자동 매칭
- **이전 템플릿**: Remix (유지보수 중, 신규 프로젝트에는 비권장)

## 4. 주요 라이브러리
- `@shopify/cli`: Shopify CLI 도구
- `@shopify/app`: 앱 개발 프레임워크
- `@shopify/polaris`: UI 컴포넌트 (2025년 10월부터 Web Components 권장)
- `@shopify/app-bridge-react`: Shopify Admin 임베딩
- `@shopify/shopify-app-react-router`: React Router 기반 앱 구축 (신규 권장)
- `@shopify/shopify-api-js`: GraphQL/REST API 클라이언트

## 5. 로컬 개발 환경
### 터널링 옵션
1. **ngrok** (기본):
   - ngrok 계정 및 인증 토큰 필요
   - HTTPS 터널 자동 생성
   - Webhooks, OAuth 콜백 필수
   
2. **Localhost** (CLI 3.80+):
   - `--use-localhost` 플래그 사용
   - mkcert로 자체 서명 인증서 생성
   - Webhooks, App proxy, Flow actions 비호환

### 개발 서버
```bash
shopify app dev                    # ngrok 터널 사용
shopify app dev --use-localhost    # localhost 사용
shopify theme dev                  # 테마 개발 (http://127.0.0.1:9292)
```

### Hot Reload
- CSS 및 섹션: 자동 hot reload
- 전체 페이지: 파일 변경 시 자동 새로고침
- React Fast Refresh 지원

### 디버깅
- Redux DevTools: 개발 스토어에서만 사용 가능
- Shopify App Bridge 디버깅 도구
- 브라우저 개발자 도구

## 6. 프로젝트 구조
```
my-shopify-app/
├── shopify.app.toml        # 앱 설정 파일
├── package.json            # 루트 의존성 및 workspaces
├── web/                    # 웹 인터페이스 (React Router)
│   ├── package.json
│   └── ...
├── extensions/             # 앱 확장 기능
│   └── [extension-name]/   # 각 확장 기능별 디렉토리
└── ...
```

### 주요 파일
- **shopify.app.toml**: 앱 레벨 구성 및 메타데이터
- **package.json** (루트): 전체 의존성 및 workspace 관리
- **package.json** (각 확장): 확장 기능별 의존성

### 디렉토리 설명
- `web/`: Shopify Admin 또는 POS에 표시될 웹 인터페이스
- `extensions/`: UI 확장, 테마 확장, 함수 등

## 7. API 및 인증
### API 종류
- **GraphQL Admin API** (권장): 2024년 10월부터 공식 권장, REST는 레거시
- **REST Admin API** (레거시): 기존 호환성 유지

### 인증 방법
- **OAuth**: 공개 앱 및 Partner Dashboard 커스텀 앱
- **Admin 생성 토큰**: Shopify Admin에서 직접 생성한 커스텀 앱

### Access Scopes
- 앱 설치 시 필요한 데이터 접근 권한 요청
- 최소 권한 원칙: 필요한 데이터만 요청
- GraphQL Admin, Storefront, Payment Apps, Customer Account API별 스코프

### API 요청
```javascript
// GraphQL 요청 시 헤더
X-Shopify-Access-Token: [your-access-token]
```

### Shopify API 클라이언트 라이브러리
- OAuth를 통한 온라인/오프라인 액세스 토큰 생성
- Admin API (REST/GraphQL) 요청 간소화
- Webhook, 세션 관리 지원

## 8. 개발 워크플로우
1. `npm init @shopify/app@latest` - 프로젝트 초기화
2. `shopify app dev` - 로컬 개발 서버 시작
3. `shopify.app.toml` 자동 업데이트 (첫 실행 시)
4. 개발 스토어 연결
5. 코드 수정 → Hot Reload 자동 반영
6. `shopify app deploy` - 프로덕션 배포

## 9. 환경 변수 관리
- `.env` 파일 사용
- 재사용 가능한 액세스 토큰 생성
- 환경 변수 통합으로 수동 자격 증명 입력 최대 35% 감소 (2025 Best Practice)

## 10. 주요 CLI 명령어
```bash
shopify version                # CLI 버전 확인
shopify login                  # Shopify 로그인
shopify app dev                # 개발 서버 시작
shopify app deploy             # 프로덕션 배포
shopify app config link        # 앱 구성 연결
shopify theme dev              # 테마 개발 서버
```

## 참고 자료
- Shopify CLI 공식 문서: https://shopify.dev/docs/api/shopify-cli
- GraphQL Admin API: https://shopify.dev/docs/api/admin-graphql
- Access Scopes: https://shopify.dev/docs/api/usage/access-scopes
- App Structure: https://shopify.dev/docs/apps/build/cli-for-apps/app-structure
