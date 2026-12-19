# Amplifier 에이전트 병렬 작업 분석

**분석일**: 2025-11-11
**목적**: 현재 프로젝트 상태에서 활용 가능한 전문 에이전트 및 병렬 작업 기회 식별
**프로젝트**: Shopify_first (조사 완료, 구현 준비 단계)

---

## 📊 현재 프로젝트 상태

### ✅ 완료된 작업
- 3개 병렬 웹 검색 조사 (환경, 시장, 프레임워크)
- 4개 Serena 메모리 저장 (핵심 정보 구조화)
- 최종 구현 계획 문서 작성 (4단계 타임라인)

### 📌 다음 단계 (구현 준비)
- Phase 1: 개발 환경 구축 (1주)
- Phase 2: MVP 개발 (4-8주) ← **현재 단계 진행 예정**

---

## 🤖 CLAUDE.md 분석: 활용 가능한 전문 에이전트

### 1. **설계 & 아키텍처 계층**

#### 1.1 `zen-architect` (필수, 높은 우선순위)
**역할**: 코드 계획, 아키텍처 설계, 모듈 분할
**활용 시점**: 구현 전 (지금!)
**사용 모드**:
- **ANALYZE 모드**: 기술 요구사항 분석, 아키텍처 설계
- **ARCHITECT 모드**: 시스템 아키텍처, 모듈 구조 정의
- **REVIEW 모드**: 설계 검토 및 최적화

**Shopify 프로젝트에서 설계 항목**:
1. ✅ 프로젝트 디렉토리 구조 설계 (권장 패턴)
2. ✅ 모듈 분할 전략 (web, extensions, utils, hooks 등)
3. ✅ 상태 관리 아키텍처 (Context API vs Redux)
4. ✅ API 계층 설계 (GraphQL 클라이언트 구성)
5. ✅ 환경 변수 및 설정 관리 구조

---

#### 1.2 `module-intent-architect` (선택적, 중간 우선순위)
**역할**: 자연어 요청을 모듈 명세로 변환
**활용 시점**: 개별 기능 단위 구현 시
**예시**:
- "GDPR 데이터 삭제 요청 처리 모듈" → 명확한 모듈 정의
- "상품 데이터 캐싱 시스템" → 구조화된 요구사항

---

#### 1.3 `api-contract-designer` (필수, 매우 높음)
**역할**: API 설계, GraphQL/REST 명세 작성
**활용 시점**: 구현 전 (지금!)
**설계 항목**:
1. ✅ GraphQL Admin API 쿼리 구조
   - 상품 조회, 주문 조회, 고객 데이터 등
2. ✅ GraphQL Mutations 설계
   - 주문 업데이트, 상품 수정 등
3. ✅ Webhook 엔드포인트 계약
   - `customers/redact` 구조
   - `shop/redact` 구조
   - `customers/data_request` 구조
4. ✅ 에러 응답 표준화
5. ✅ API 인증 전략 (OAuth, Access Token)

**산출물**: OpenAPI/GraphQL SDL 문서

---

### 2. **데이터 & 보안 계층**

#### 2.1 `database-architect` (선택적, 중간 우선순위)
**역할**: 데이터 모델 설계, 저장소 구조
**활용 시점**: 데이터 저장 필요 시 (Phase 2 중반)
**설계 항목**:
1. ✅ 고객 데이터 저장 구조 (GDPR 준수)
2. ✅ 주문/상품 캐싱 전략
3. ✅ 세션 데이터 관리
4. ✅ 모니터링 데이터 저장소 (선택)

**기술 선택**:
- Shopify Session Storage
- Redis (캐싱)
- PostgreSQL (장기 저장, 선택)

---

#### 2.2 `security-guardian` (필수, 매우 높음)
**역할**: 보안 검증, 취약점 분석, 보안 정책
**활용 시점**: 구현 전 & 구현 후 검증
**검증 항목**:
1. ✅ GDPR 준수 체크리스트
   - 데이터 접근 제한
   - 데이터 삭제 프로세스
   - 개인정보보호정책 요구사항
2. ✅ API 보안
   - Access Token 관리
   - Rate Limiting
   - CORS 정책
   - CSRF 보안
3. ✅ 환경 변수 보안
   - 민감 정보 (.env) 관리
   - Secret 관리 전략
4. ✅ 인증/인가 설계
   - OAuth 2.0 흐름
   - Admin API Access
5. ✅ 웹훅 보안
   - HMAC 검증
   - IP 화이트리스트

**심사 거절 방지**:
- 60% 이상이 GDPR 웹훅 누락 → security-guardian으로 사전 검증!

---

### 3. **성능 & 최적화 계층**

#### 3.1 `performance-optimizer` (필수, 높음)
**역할**: 성능 분석, 최적화 전략
**활용 시점**: 구현 전 (목표 설정) & 구현 후 (검증)
**최적화 항목**:
1. ✅ Lighthouse 점수 목표 설정 (70점 이상)
2. ✅ 번들 사이즈 최적화 (Polaris, React Router)
3. ✅ API 호출 최적화
   - 배치 쿼리
   - 캐싱 전략
4. ✅ 초기 로드 시간 목표 (< 2초)
5. ✅ 모바일 성능 (Core Web Vitals)

**산출물**: 성능 기준 및 최적화 전략 문서

---

### 4. **테스트 & 검증 계층**

#### 4.1 `test-coverage` (필수, 높음)
**역할**: 테스트 전략, 테스트 계획 수립
**활용 시점**: 구현 전 (지금!)
**테스트 전략**:
1. ✅ 단위 테스트 (Unit)
   - React 컴포넌트 (Vitest, React Testing Library)
   - GraphQL 호출 (Mock)
   - Utility 함수
2. ✅ 통합 테스트 (Integration)
   - API 레이어 (GraphQL 쿼리/뮤테이션)
   - 웹훅 처리
3. ✅ E2E 테스트 (End-to-End)
   - Shopify Admin UI 플로우
   - GDPR 웹훅 처리
4. ✅ 성능 테스트
   - Lighthouse 자동화
   - API 응답 시간

**목표**: 라인 커버리지 70% 이상

---

#### 4.2 `bug-hunter` (선택적, 낮음-중간)
**역할**: 버그 찾기, 디버깅
**활용 시점**: 개발 중 & 테스트 단계
**적용 영역**:
- API 호출 오류
- 웹훅 처리 버그
- 상태 관리 오류

---

### 5. **분석 & 혁신 계층**

#### 5.1 `analysis-engine` (선택적, 중간)
**역할**: 심화 분석, 패턴 찾기
**활용 시점**: 설계 검증, 최적화 기회 발굴
**분석 항목**:
1. DEEP 모드: 설계 상세 분석
2. SYNTHESIS 모드: 여러 설계 통합 검증
3. TRIAGE 모드: 빠른 필터링

---

#### 5.2 `insight-synthesizer` (선택적, 낮음)
**역할**: 혁신적 연결, 극단적 단순화
**활용 시점**: 복잡한 문제 해결 시
**예시**:
- "GDPR 준수 + 성능 + 보안을 모두 만족하는 설계"
- "아키텍처 단순화 기회"

---

### 6. **외부 통합 계층**

#### 6.1 `integration-specialist` (선택적, 중간)
**역할**: 외부 API 통합, MCP 연결
**활용 시점**: 선택 기능 구현 시
**통합 항목**:
1. ✅ ngrok / Shopify Tunnel
2. ✅ Shopify Billing API (결제 기능)
3. ✅ 모니터링 도구 (Sentry, DataDog)
4. ✅ Analytics (Shopify Analytics API)

---

### 7. **메타/관리 계층**

#### 7.1 `post-task-cleanup` (선택적, 낮음)
**역할**: 작업 완료 후 정리, 임시 파일 제거
**활용 시점**: 각 Phase 완료 시

---

#### 7.2 `contract-spec-author` (선택적, 높음)
**역할**: Contract & Implementation Spec 작성
**활용 시점**: 모듈 정의 후
**산출물**: 정식 명세 문서

---

#### 7.3 `subagent-architect` (선택적, 낮음)
**역할**: 새로운 에이전트 타입 정의
**활용 시점**: 필요시만 (현재는 불필요)

---

## 🔄 병렬 작업 가능 구조 분석

### 현재 상황 (Phase 1: 개발 환경 구축)
**특성**: 순차적 작업
- 각 단계가 이전 단계에 의존
- 병렬화 어려움

### 지금 실행 가능 (설계 단계)
**특성**: 완전히 독립적, 병렬 실행 가능! ✅

```
현재 상태
↓
조사 완료 (✅)
↓
설계 단계 (← 지금 여기!)
├─ zen-architect (아키텍처)
├─ api-contract-designer (API 계약)
├─ security-guardian (보안)
├─ test-coverage (테스트)
├─ performance-optimizer (성능)
├─ database-architect (데이터)
└─ analysis-engine (분석)
     ↓ (모두 병렬!)
     ↓
구현 단계 (modular-builder)
     ↓
테스트 단계 (test-coverage + bug-hunter)
     ↓
최적화 단계 (performance-optimizer)
     ↓
보안 검증 (security-guardian)
     ↓
배포
```

---

## 🎯 추천 병렬 작업 계획

### **1단계: 설계 문서 생성 (병렬, 추천!)**

**동시 실행할 에이전트** (완전히 독립적):

#### Group A: 아키텍처 설계 (필수)
1. **zen-architect (ANALYZE 모드)**
   - 목표: 프로젝트 아키텍처 설계서
   - 입력: 조사 결과 + 기술 스택
   - 산출: `ARCHITECTURE_DESIGN.md`

2. **api-contract-designer**
   - 목표: GraphQL 및 Webhook 계약서
   - 입력: IMPLEMENTATION_PLAN.md
   - 산출: `API_CONTRACT_SPEC.md`

3. **security-guardian (사전 검증)**
   - 목표: 보안 체크리스트 & GDPR 준수 계획
   - 입력: 아키텍처 설계 개요
   - 산출: `SECURITY_REQUIREMENTS.md`

#### Group B: 품질 보증 (필수)
4. **test-coverage**
   - 목표: 테스트 전략 & 테스트 계획
   - 입력: 핵심 기능 요구사항
   - 산출: `TEST_STRATEGY.md`

5. **performance-optimizer**
   - 목표: 성능 목표 & 최적화 전략
   - 입력: Shopify 앱 성능 기준
   - 산출: `PERFORMANCE_REQUIREMENTS.md`

#### Group C: 데이터 (선택적)
6. **database-architect** (데이터 저장 필요 시)
   - 목표: 데이터 모델 설계
   - 산출: `DATA_MODEL_DESIGN.md`

7. **analysis-engine** (설계 검증)
   - 목표: 통합 설계 분석
   - 산출: `DESIGN_ANALYSIS.md`

---

### **2단계: 통합 계획 작성 (순차)**
- 모든 설계 문서 수집
- `modular-builder` 준비를 위한 최종 플랜 작성

---

### **3단계: 구현 (순차)**
- `modular-builder` 사용 (설계 기반)
- Phase 2 MVP 개발

---

## 📋 에이전트별 상세 작업 설정

### 1. zen-architect (ANALYZE 모드)

**프롬프트 핵심**:
```
목표: Shopify 앱 프로젝트 아키텍처 설계

입력:
1. IMPLEMENTATION_PLAN.md (4단계 계획)
2. 기술 스택: React Router v7, Polaris, GraphQL
3. Phase 2 MVP 요구사항:
   - 상품 관리 UI
   - GDPR 웹훅 처리
   - API 캐싱

산출물:
- 프로젝트 디렉토리 구조 (권장)
- 모듈 분할 전략
- 계층 구조 (UI, API, Utils, Hooks 등)
- 상태 관리 설계
- 에러 처리 전략

CLAUDE.md 규칙 준수:
- 파일 최대 600줄
- 모듈화 & 재사용성
- 단일 책임 원칙
```

---

### 2. api-contract-designer

**프롬프트 핵심**:
```
목표: Shopify GraphQL Admin API 및 Webhook 계약 설계

설계 항목:
1. GraphQL 쿼리 설계
   - 상품 조회 (products, variants)
   - 주문 조회
   - 고객 데이터

2. GraphQL Mutations
   - 상품 업데이트
   - 주문 상태 변경

3. Webhook 엔드포인트 (필수!)
   - POST /webhooks/customers/redact
   - POST /webhooks/shop/redact
   - POST /webhooks/customers/data_request

4. 에러 응답 표준화
5. 인증 헤더 정의

산출물:
- GraphQL 쿼리 예제
- Webhook 요청/응답 명세
- HTTP 상태 코드 정의
```

---

### 3. security-guardian

**프롬프트 핵심**:
```
목표: Shopify 앱 보안 요구사항 정의

검증 항목:
1. GDPR 준수 (⚠️ 심사 통과 필수!)
   - 데이터 수집 제한
   - 웹훅 구현 요구사항
   - 개인정보보호정책 항목

2. API 보안
   - Access Token 관리
   - HMAC 웹훅 검증
   - Rate Limiting

3. 환경 변수 보안
   - .env 파일 관리
   - Secret 저장소

4. 데이터 암호화
   - 전송 중 (HTTPS)
   - 저장 시 (선택)

산출물:
- 보안 체크리스트
- GDPR 구현 가이드
- 보안 코드 패턴
- 심사 준비 목록
```

---

### 4. test-coverage

**프롬프트 핵심**:
```
목표: 포괄적 테스트 전략 수립

테스트 계획:
1. 단위 테스트 (Unit)
   - React 컴포넌트 (Polaris)
   - Utility 함수
   - API 클라이언트 (Mock)

2. 통합 테스트 (Integration)
   - GraphQL 호출 체인
   - 웹훅 처리 로직
   - 에러 처리

3. E2E 테스트 (End-to-End)
   - 관리자 UI 플로우
   - GDPR 웹훅 트리거

4. 성능 테스트
   - Lighthouse 자동화
   - API 응답 시간

목표: 라인 커버리지 70%+

산출물:
- 테스트 프레임워크 선택
- 테스트 파일 구조
- Mock 전략
- CI/CD 테스트 파이프라인
```

---

### 5. performance-optimizer

**프롬프트 핵심**:
```
목표: Shopify 앱 성능 목표 설정 및 최적화 전략

성능 목표:
1. Lighthouse 점수 70+ (App Store 요구)
2. API 응답 시간: 95% < 500ms
3. 초기 로드: < 2초
4. 번들 사이즈: < 200KB (gzip)

최적화 항목:
1. 번들 최적화
   - React Router 코드 스플리팅
   - Polaris 컴포넌트 트리 쉐이킹

2. 캐싱 전략
   - GraphQL 결과 캐싱
   - 브라우저 캐싱

3. API 호출 최적화
   - 배치 쿼리
   - 쿼리 필드 제한

4. 이미지 최적화
   - WebP 포맷
   - Responsive 이미지

산출물:
- 성능 기준 문서
- 최적화 체크리스트
- 성능 모니터링 방법
```

---

### 6. database-architect (선택, 데이터 저장 필요 시)

**프롬프트 핵심**:
```
목표: Shopify 앱 데이터 모델 설계

데이터 요구사항:
1. 세션 저장 (Shopify Session Storage)
2. 캐시 저장소 (Redis, 선택)
3. 장기 데이터 (PostgreSQL, 선택)
4. GDPR 준수 (데이터 삭제 메커니즘)

산출물:
- ER 다이어그램
- 테이블 정의
- 마이그레이션 전략
- 백업/복구 계획
```

---

## 🔄 병렬 실행 타임라인

### Timeline: 이번 주 (설계 완성)

```
Day 1 (월):
- zen-architect 실행 (ANALYZE)
- api-contract-designer 실행
- security-guardian 실행
- test-coverage 실행
- performance-optimizer 실행
↓ (병렬, 약 30분-1시간)

Day 2-3 (화-수):
- 설계 문서 검토 & 통합
- 충돌/간격 해결

Day 4 (목):
- database-architect 실행 (선택)
- analysis-engine 실행 (검증)
↓ (병렬)

Day 5 (금):
- 최종 설계 문서 통합
- modular-builder 준비
- Phase 2 구현 계획 확정
```

---

## 📊 에이전트 선택 매트릭스

| 에이전트 | 우선순위 | 병렬 가능 | 산출물 | 예상 시간 |
|---------|---------|---------|--------|---------|
| **zen-architect** | 🔴 필수 | ✅ 예 | 아키텍처 설계 | 20-30분 |
| **api-contract-designer** | 🔴 필수 | ✅ 예 | API 계약 | 20-30분 |
| **security-guardian** | 🔴 필수 | ✅ 예 | 보안 계획 | 15-25분 |
| **test-coverage** | 🔴 필수 | ✅ 예 | 테스트 전략 | 15-25분 |
| **performance-optimizer** | 🟡 높음 | ✅ 예 | 성능 목표 | 15-25분 |
| **database-architect** | 🟡 중간 | ✅ 예 | 데이터 설계 | 15-20분 |
| **analysis-engine** | 🟡 중간 | ✅ 예 | 통합 분석 | 10-15분 |
| **contract-spec-author** | 🟢 선택 | ❌ 아니오* | 형식 명세 | 20-30분 |
| **modular-builder** | 🔴 필수 | ❌ 순차 | 구현 코드 | 4-8주 |
| **bug-hunter** | 🟢 선택 | ❌ 순차 | 버그 리포트 | 변동 |

*contract-spec-author는 다른 설계가 완료된 후 실행

---

## 🎯 최종 권장 실행 계획

### **즉시 실행 (지금!)**

**병렬 실행 Group (5개 에이전트)**:
```
Task 1: zen-architect (ANALYZE)
Task 2: api-contract-designer
Task 3: security-guardian (GDPR 검증)
Task 4: test-coverage
Task 5: performance-optimizer
```

**동시 실행 → 약 30-60분 내 완료**

### **후속 작업 (1-2일 후)**

**검증 & 통합**:
```
Task 6: analysis-engine (SYNTHESIS 모드)
- 5개 설계 문서 통합 분석
- 충돌/개선 제안

Task 7: database-architect (선택)
- 데이터 모델 정의
```

### **구현 단계 (1주 후)**

**설계 기반 구현**:
```
Task 8: modular-builder
- IMPLEMENTATION_PLAN.md + 5개 설계 문서 기반
- Phase 2 MVP 구현
```

---

## 📝 Serena 메모리 (기존)

이미 저장된 메모리:
- ✅ `shopify_environment_setup` - 환경 설정
- ✅ `shopify_app_market_process` - 시장 프로세스
- ✅ `shopify_frameworks_practices` - 기술 스택
- ✅ `shopify_implementation_plan` - 구현 계획

**추가할 메모리 (설계 완료 후)**:
- ⬜ `shopify_architecture_design` - 아키텍처
- ⬜ `shopify_api_contracts` - API 명세
- ⬜ `shopify_security_plan` - 보안 계획
- ⬜ `shopify_test_strategy` - 테스트 전략

---

## 💡 핵심 통찰

### 현재 프로젝트 단계
```
조사 완료 ✅
  ↓
설계 필요 ← 5개 에이전트 병렬 실행
  ↓
구현 계획 ← analysis-engine 통합
  ↓
구현 ← modular-builder
```

### 왜 지금이 최적인가?
1. **독립성**: 5개 설계는 서로 의존성 없음
2. **시간 절감**: 병렬 실행으로 1/5 시간
3. **품질**: 전문 에이전트 각각이 최고 수준 설계
4. **통합**: analysis-engine이 일관성 검증
5. **근거**: CLAUDE.md의 병렬 실행 강제 규칙

---

## ✨ 다음 질문

**사용자 선택지**:

### Option 1: 즉시 5개 에이전트 병렬 실행
→ 설계 문서 5개 생성
→ 분석 통합
→ 구현 시작

### Option 2: 단계적 실행
→ zen-architect만 먼저
→ 검토 후 추가 에이전트 실행

### Option 3: 선택적 실행
→ "필수"만 4개 실행
→ database-architect는 나중

---

**문서 작성일**: 2025-11-11
**다음 리뷰**: 에이전트 실행 전