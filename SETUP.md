# 개발 환경 설정 가이드 (SETUP)

> 📚 Shopify_first 프로젝트의 상세 개발 환경 설정 및 초기화 가이드

**목차**
- [사전 준비](#사전-준비)
- [1단계: Node.js 설치](#1단계-nodejs-설치)
- [2단계: Shopify Partner 계정 설정](#2단계-shopify-partner-계정-설정)
- [3단계: 프로젝트 초기화](#3단계-프로젝트-초기화)
- [4단계: 환경 변수 설정](#4단계-환경-변수-설정)
- [5단계: 개발 서버 실행](#5단계-개발-서버-실행)
- [IDE 설정](#ide-설정)
- [트러블슈팅](#트러블슈팅)

---

## 사전 준비

### 요구사항 확인
- [ ] macOS, Linux, Windows 중 하나
- [ ] 관리자 권한 (필요할 경우)
- [ ] 인터넷 연결
- [ ] Git (버전 관리)
- [ ] 텍스트 에디터 (VSCode 권장)

### 선택사항 (권장)
- Shopify Partner 계정 (앱 배포 시 필요)
- ngrok 계정 (로컬 터널링)
- GraphQL 클라이언트 (API 테스트: Insomnia, Postman)

---

## 1단계: Node.js 설치

### macOS (Homebrew)
```bash
# Homebrew 설치 (미설치 시)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Node.js 설치
brew install node@18

# 버전 확인
node -v   # v18.0.0 이상
npm -v    # v9.0.0 이상

# npm 최신 버전으로 업그레이드
npm install -g npm@latest
```

### Linux (Ubuntu/Debian)
```bash
# 패키지 목록 업데이트
sudo apt update
sudo apt upgrade -y

# Node.js 설치 (NodeSource 저장소)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 버전 확인
node -v   # v18.0.0 이상
npm -v    # v9.0.0 이상
```

### Windows (Chocolatey)
```powershell
# Chocolatey 설치 (관리자 권한)
Set-ExecutionPolicy Bypass -Scope Process -Force
[System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Node.js 설치
choco install nodejs

# 버전 확인
node -v   # v18.0.0 이상
npm -v    # v9.0.0 이상
```

### Node 버전 관리 (선택사항)

**nvm 사용** (macOS/Linux):
```bash
# nvm 설치
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# 셸 재시작 후
nvm install 18
nvm use 18
nvm alias default 18
```

**fnm 사용** (모든 OS):
```bash
# fnm 설치
curl -fsSL https://fnm.io/install | bash

# fnm 초기화
fnm install 18
fnm use 18
fnm default 18
```

---

## 2단계: Shopify Partner 계정 설정

### 2.1 Partner 계정 생성

1. **Shopify Partners 방문**
   ```
   https://partners.shopify.com
   ```

2. **계정 생성**
   - 이메일 주소로 가입
   - 비밀번호 설정
   - 회사 정보 입력 (또는 개인명)

3. **인증 완료**
   - 이메일 인증 링크 클릭
   - 휴대폰 인증 (2FA 권장)

### 2.2 개발 스토어 생성

1. **Dashboard 접속**
   ```
   https://partners.shopify.com/dashboard
   ```

2. **"Development stores" 클릭**

3. **"Create app" → "Create store" 선택**
   - 스토어 이름: `shopify-first-dev`
   - 버전: 최신 (예: 2024년 11월)
   - 통화: USD 또는 원하는 통화

4. **스토어 생성 완료**
   - 개발 스토어 URL 메모 (예: `https://shopify-first-dev.myshopify.com`)

### 2.3 API 자격증명 생성

1. **Apps and integrations → App and sales channel settings 접속**

2. **"Develop apps for your stores" 클릭**

3. **"Create an app" 클릭**
   - 앱 이름: `Shopify First Development`
   - Admin API access scopes 선택:
     ```
     read_products
     write_products
     read_orders
     write_orders
     read_customers
     write_customers
     read_inventory
     write_inventory
     ```

4. **API 자격증명 복사**
   - API key (비공개)
   - API secret (비공개)
   - Access token 생성 (나중에 필요)

---

## 3단계: 프로젝트 초기화

### 3.1 저장소 클론

```bash
# 저장소 클론
git clone <repository-url>
cd Shopify_first

# 기본 정보 확인
git log --oneline | head -5
git branch -a
```

### 3.2 의존성 설치

```bash
# npm 캐시 정리 (선택사항)
npm cache clean --force

# 의존성 설치
npm install

# 설치 완료 확인
npm list --depth=0
```

### 3.3 Git 설정

```bash
# 사용자 정보 설정 (처음 사용할 경우)
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# 또는 프로젝트별 설정
git config user.name "Your Name"
git config user.email "your.email@example.com"

# 설정 확인
git config --list | grep user
```

---

## 4단계: 환경 변수 설정

### 4.1 .env.local 파일 생성

```bash
# .env.example을 기반으로 .env.local 생성
cp .env.example .env.local

# 파일 내용 확인
cat .env.local
```

### 4.2 환경 변수 입력

**텍스트 에디터에서 `.env.local` 파일 열기** (예: VSCode):
```bash
code .env.local
```

**다음 변수들을 Shopify Partner Dashboard에서 복사한 값으로 채우기:**

```env
# ==========================================
# 1. Shopify App Configuration
# ==========================================
SHOPIFY_API_KEY=your_api_key_here
SHOPIFY_API_SECRET=your_api_secret_here
SHOPIFY_APP_URL=http://localhost:3000
# 배포 후: https://your-domain.com

# ==========================================
# 2. Shopify Admin API
# ==========================================
SHOPIFY_ADMIN_API_ACCESS_TOKEN=your_access_token_here
# Partner Dashboard → Apps → "Shopify First Development" → Admin API access tokens
SHOPIFY_ADMIN_API_VERSION=2025-01
# 최신 버전 확인: https://shopify.dev/api/admin-graphql

# ==========================================
# 3. Session Configuration (개발용 설정)
# ==========================================
SESSION_SECRET=your-random-secret-key-min-32-chars
# 생성: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# ==========================================
# 4. GDPR Webhook Configuration
# ==========================================
GDPR_WEBHOOK_SECRET=same_as_SHOPIFY_API_SECRET
# Webhook 서명 검증용 (SHOPIFY_API_SECRET과 동일)

# ==========================================
# 5. Development Environment
# ==========================================
NODE_ENV=development
LOG_LEVEL=debug
# 또는: info, warn, error

# ==========================================
# 6. Database Configuration (선택사항, Phase 2+)
# ==========================================
# DATABASE_URL=postgresql://localhost:5432/shopify_app

# ==========================================
# 7. Email Configuration (선택사항, GDPR 데이터 요청)
# ==========================================
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=your_email@gmail.com
# SMTP_PASSWORD=your_app_password_here
# SMTP_FROM=noreply@your-app.com

# ==========================================
# 8. Feature Flags
# ==========================================
ENABLE_GDPR_WEBHOOKS=true
ENABLE_LOGGING=true
```

### 4.3 환경 변수 생성 (자동)

**Session Secret 생성**:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# 출력 예: abc123def456abc123def456abc123def456

# 이 값을 SESSION_SECRET에 입력
```

### 4.4 보안 확인

```bash
# .env.local이 .gitignore에 있는지 확인
cat .gitignore | grep ".env"

# Git에 실수로 커밋되지 않았는지 확인
git status | grep ".env"
# ".env.local"이 나타나면 안 됨
```

---

## 5단계: 개발 서버 실행

### 5.1 서버 시작

```bash
# 개발 서버 시작 (HMR 활성화)
npm run dev

# 출력 예:
# ➜  Local:   http://localhost:3000/
# ➜  Press h to show help
```

### 5.2 브라우저에서 접속

```
http://localhost:3000
```

**예상 결과:**
- Shopify 앱이 로드됨
- 네비게이션 바 표시
- 에러 없음 (콘솔 확인)

### 5.3 Shopify Admin에서 테스트

1. **Shopify Admin 접속**
   ```
   https://shopify-first-dev.myshopify.com/admin
   ```

2. **"Apps and sales channels" → "Shopify First Development" 클릭**

3. **앱이 로드되는지 확인**

### 5.4 서버 중지

```bash
# 터미널에서 Ctrl+C 입력
# 또는
npm run dev
# 그 후 q 입력
```

---

## IDE 설정

### VSCode 권장 설정

#### 5.1 필수 확장 프로그램 설치

1. **Extensions 열기** (`Ctrl+Shift+X` / `Cmd+Shift+X`)

2. **다음 확장 프로그램 설치:**
   - **TypeScript Vue Plugin** (`Vue.volar`)
   - **TypeScript** (내장, 업데이트 확인)
   - **ESLint** (`dbaeumer.vscode-eslint`)
   - **Prettier** (`esbenp.prettier-vscode`)
   - **REST Client** (`humao.rest-client`) - API 테스트용

#### 5.2 VSCode 설정 (.vscode/settings.json)

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.formatOnPaste": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[typescriptreact]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true
}
```

#### 5.3 권장 확장 프로그램 (선택사항)

- **GraphQL: Language Feature Support** - GraphQL 쿼리 지원
- **Tailwind CSS IntelliSense** - Tailwind 자동완성
- **Thunder Client** 또는 **REST Client** - API 테스트
- **GitLens** - Git 히스토리 추적

### 기타 IDE

#### WebStorm / IntelliJ IDEA
```
Settings → Languages & Frameworks → TypeScript
✓ Enable TypeScript Compiler
✓ Use tsconfig.json
```

#### Vim / Neovim
```bash
# vim-lsp 또는 coc-nvim으로 TypeScript 지원 추가
# 상세 설정은 IDE별 문서 참조
```

---

## 트러블슈팅

### npm install 실패

**증상**: `npm ERR! code ERESOLVE`

**해결책**:
```bash
# 1. npm 캐시 정리
npm cache clean --force

# 2. node_modules 삭제 및 재설치
rm -rf node_modules package-lock.json
npm install

# 3. npm 레지스트리 변경 (중국/아시아)
npm config set registry https://registry.npmmirror.com
npm install
```

### Node.js 버전 호환성 문제

**증상**: `Unsupported Node version`

**해결책**:
```bash
# 현재 Node 버전 확인
node -v

# 올바른 버전으로 변경 (nvm 사용)
nvm install 18
nvm use 18

# 또는 직접 Node.js 재설치
# https://nodejs.org/en/download/ 에서 18.0.0 이상 버전 다운로드
```

### npm run dev 포트 충돌

**증상**: `Port 3000 is already in use`

**해결책**:
```bash
# 1. 다른 포트 사용
npm run dev -- --port 3001

# 2. 기존 프로세스 종료
# macOS/Linux:
lsof -i :3000
kill -9 <PID>

# Windows (PowerShell):
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### GraphQL API 401 Unauthorized

**증상**: GraphQL 요청 시 `Unauthorized`

**해결책**:
```bash
# 1. .env.local 확인
echo $SHOPIFY_ADMIN_API_ACCESS_TOKEN

# 2. Shopify Partner Dashboard에서 토큰 재생성
# https://partners.shopify.com → Apps → Shopify First Development
# → Configuration → Admin API credentials

# 3. 토큰 새로고침 (.env.local 업데이트)
cp .env.example .env.local
# 새 토큰 입력

# 4. 서버 재시작
npm run dev
```

### HMR 작동 안 함

**증상**: 코드 수정 후 자동 새로고침 안 됨

**해결책**:
```bash
# 1. 브라우저 캐시 비우기
# DevTools: Cmd+Shift+Delete (또는 F12 → Network → Disable cache)

# 2. Vite 캐시 정리
rm -rf .vite
npm run dev

# 3. 브라우저 재시작
# Chrome: Cmd+Shift+T (마지막 탭 복원)
```

### TypeScript 타입 에러

**증상**: `Property does not exist on type`

**해결책**:
```bash
# 1. TypeScript 타입 확인
npm run type-check

# 2. node_modules/@types 재설치
npm install --save-dev @types/node @types/react

# 3. tsconfig.json 확인
cat tsconfig.json | grep -A5 '"types"'
```

### ESLint 에러

**증상**: `Parsing error: Unexpected token`

**해결책**:
```bash
# 1. ESLint 캐시 정리
npx eslint --cache --cache-location .eslintcache --fix

# 2. .eslintrc.json 문법 확인
npm run lint

# 3. Prettier 자동 포맷
npm run format
```

### Shopify Admin 앱 로드 실패

**증상**: "App couldn't be loaded" 에러

**해결책**:
```bash
# 1. 개발 서버 확인
npm run dev

# 2. 앱 URL 확인 (.env.local)
cat .env.local | grep SHOPIFY_APP_URL

# 3. ngrok 사용 (필요할 경우)
npm run dev
# ngrok 터널 주소로 Shopify 앱 URL 업데이트

# 4. 캐시 비우기
# Shopify Admin → Apps → 다시 열기
```

---

## 다음 단계

개발 환경 설정이 완료되었습니다! 다음은:

1. ✅ **Node.js 설치** 완료
2. ✅ **Shopify Partner 계정** 생성 완료
3. ✅ **프로젝트 초기화** 완료
4. ✅ **환경 변수 설정** 완료
5. ✅ **개발 서버 실행** 완료

### 추천 다음 단계:
- `README.md` 읽기 - 프로젝트 개요 이해
- `CLAUDE.md` 읽기 - 개발 규칙 확인
- `MVP_MODULE_DESIGN.md` 읽기 - 모듈 구조 이해
- 첫 번째 기능 개발 시작

---

## 유용한 명령어 모음

```bash
# 개발
npm run dev              # 개발 서버 시작
npm run dev:remix        # Remix 개발 모드
npm run dev:shopify      # Shopify CLI 모드

# 검증
npm run type-check       # TypeScript 타입 검사
npm run lint             # ESLint 실행
npm run format           # Prettier 포맷팅

# 빌드
npm run build            # 프로덕션 빌드
npm run preview          # 빌드 미리보기

# 테스트
npm run test             # Vitest 테스트
npm run test:ui          # Vitest UI

# Shopify
npm run shopify          # Shopify CLI 명령어
```

---

**Last Updated**: 2025-11-23
**Shopify API Version**: 2025-01
**Node.js 최소 버전**: 18.0.0
