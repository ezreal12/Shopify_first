# Claude Code 프로젝트 개발 규칙
- 사용자에게 답변을 제공할 때만 한국어로 답변합니다.
- **아래 core_development_rules는 반드시 서브 에이전트에도 강조되어야하는 필수 규칙입니다.**
<core_development_rules>
- 이 프로젝트는 **Microsoft Amplifier 기반의 전문 에이전트 시스템**을 활용합니다.
- **업무 단위를 나누어 병렬 수행이 가능한 경우 서브 에이전트를 이용하여 업무를 병렬 수행합니다.**
- **소스코드를 작성하기 전, 사용자에게 요청을 받았을 때는 Serena MCP의 메모리와 코드베이스를 적극적으로 이용하여 먼저 관련 소스코드를 탐색하고 구조를 파악합니다.**
- **프로젝트에 관한 새로운 정보를 알았을 때 Serena MCP를 이용하여 이러한 정보를 메모리에 실시간으로 업데이트합니다.**
- **Serena MCP의 메모리에서 잘못된 정보가 있는 경우, 이를 올바른 정보로 실시간으로 업데이트합니다.**
- **별다른 요청 없이 token compact 요청을 받은 경우 "제가 했던 모든 요청, 당신이 수행했던 모든 작업 과정, 각 작업 과정에서 당신이 수정한 모든 파일 목록은 온전하게 보존하세요."**
</core_development_rules>
## ⚠️ 필수 작업 프로세스 (MANDATORY WORKFLOW)

**모든 작업은 반드시 다음 순서를 따라야 합니다:**

1. **요청 분석**: 사용자 요청을 완전히 이해하고 작업 범위 파악
2. **작업 분할**: 병렬 수행 가능한 독립적 작업 단위로 분할
3. **에이전트 계획**: 각 작업에 적합한 전문 에이전트 선정 및 실행 순서 결정
4. **계획 승인**: 에이전트 활용 계획을 사용자에게 제시하고 승인 받음
5. **병렬 실행**: Task 도구로 독립적 에이전트들을 동시에 실행
6. **순차 실행**: 의존성 있는 작업은 순서대로 실행
7. **결과 통합**: 각 에이전트 결과를 통합하여 최종 산출물 생성
8. **즉시 저장**: 모든 작업물을 파일로 즉시 저장

**위 프로세스를 따르지 않으면 작업 효율성이 현저히 저하되고 프로젝트 품질이 떨어집니다.**

---

## 🎯 전체 프로젝트 공통 규칙

### 1. 개발 철학 (CORE PHILOSOPHY)

#### 1.1 소스코드 관리
- 각 소스코드 파일은 최대 **600줄** 유지
- 파일 길어지면 별도 파일로 분리
- 재사용 가능한 코드는 모듈화
- Vue 컴포넌트는 단일 책임 원칙 준수

#### 1.2 테스트 및 검증
- 수정 후 즉시 테스트 수행
- **⚠️ CRITICAL - 작업 완료 조건 (CRITICAL)**:
  - 프론트엔드/UI 기능 수정 후 반드시 Chrome DevTools MCP로 검증을 완료해야 "작업 완료"로 간주합니다.
  - ❌ 코드 수정만으로는 작업 미완료
  - ❌ 터미널 테스트(curl)만으로는 작업 미완료
  - ✅ Chrome DevTools MCP로 실제 브라우저에서 동작 확인 필수
  - ✅ 스크린샷 증거 수집 필수 (UI 검증)
- **프론트엔드**: Chrome DevTools MCP만 사용
- **⚠️ CRITICAL - Dev Tools MCP 타임아웃 설정**:
  - 모든 Chrome DevTools MCP 작업은 **최소 2초 이상**의 타임아웃 설정 필수
  - 복잡한 작업(API 호출, 네트워크 요청)은 **5초 이상** 권장
  - 타임아웃 미설정 시 작업 실패 및 브라우저 상태 불안정 초래
  - 타임아웃 설정: MCP 도구 호출 시 `timeout` 파라미터 명시
- 문제 발견 시 상세 브리핑 후 근본 원인 파악
- 에러 발생 시 브라우저 상태 점검 및 필요시 새 탭/세션 재생성

#### 1.3 데이터 진실성
- 실제 데이터만 사용 (Virtual, Mock, Fake 금지)
- 모든 결과 보고/에러 추적은 로그 기반

#### 1.4 개발 프로세스
- 순차적 단계별 개발
- 각 단계 도구는 웹 검색 필수
- 가장 중요한 작업부터 시작
- 테스트 완료 후 사용자 승인 대기

#### 1.5 로깅 및 에러 처리
- 상세한 로그 작성 (에러 발생 시 즉시 추적 가능)
- 에러 발생 시 웹 검색으로 정보 수집
- 하드코딩된 예외 처리 금지
- 에러 메시지 정상 출력이 표준

#### 1.6 문서화
- `FEATURE_ROADMAP.md` 생성 및 실시간 업데이트
- 기능 하나씩 점진적으로 작업
- 개발 단계 및 체크리스트 관리

#### 1.7 보고서 작성 규칙 (REPORT GENERATION)
- **모든 분석 결과는 브리핑이 아닌 상세 보고서 파일로 작성**
- 브리핑: 최소한의 요약만 제공 (문서는 별도로 작성)
- 보고서 파일: `/docs/REPORTS/` 디렉토리에 저장
- 파일 형식: Markdown (.md)
- 보고서는 브리핑 내용보다 훨씬 더 상세하고 깊이 있어야 함
- 각 보고서는 독립적으로 읽을 수 있도록 작성
- **문서 길이 제한**: 단일 파일 최대 15,000자
  - 초과 시 `_PART1.md`, `_PART2.md`, `_PART3.md` 등으로 분할
  - 각 part별 목차 및 연계 정보 명시
  - INDEX 파일에서 모든 part 연결

### 2. 프로젝트 실행 및 관리

#### 🚀 개발 환경 시작

**자동 시작**
```bash
npm run dev
```

**빌드 및 검증**
```bash
npm run build          # 프로덕션 빌드
npm run preview        # 빌드 결과 미리보기
npm run lint           # ESLint 실행
npm run type-check     # TypeScript 타입 체크
```

#### 🔍 주요 개발 명령어

| 명령어 | 기능 | 용도 |
|--------|------|------|
| `npm run dev` | 개발 서버 실행 | 개발 중 hot reload |
| `npm run build` | 프로덕션 빌드 | 배포 전 빌드 |
| `npm run preview` | 빌드 결과 테스트 | 배포 결과 검증 |
| `npm run lint` | ESLint 실행 | 코드 스타일 검사 |
| `npm run type-check` | TypeScript 타입 체크 | 타입 안정성 검증 |

#### 💡 개발 중 테스트 및 검증

**프론트엔드 개발 (Hot Reload)**
```bash
npm run dev
# 코드 수정 후 자동으로 반영됨
```

**Chrome DevTools를 통한 검증**
```bash
# MCP Chrome DevTools 사용하여 실시간 디버깅
# - 엘리먼트 검사 (timeout: 2000ms)
# - 콘솔 에러 확인 (timeout: 2000ms)
# - 성능 분석 (timeout: 3000ms)
# - 네트워크 요청 추적 (timeout: 5000ms)
# - API 호출 검증 (timeout: 5000ms 이상)

# ⚠️ CRITICAL: 모든 MCP 작업에 명시적 타임아웃 설정 필수
# 예: mcp__chrome-devtools__take_snapshot(timeout=2000)
#     mcp__chrome-devtools__list_network_requests(timeout=5000)
```

**빌드 결과 검증**
```bash
npm run build
npm run preview
# http://localhost:4173 에서 빌드 결과 확인
```

#### ⚠️ 주의사항

- ✅ `npm run dev` 사용하여 개발 (Hot Reload)
- ✅ Chrome DevTools MCP로 실시간 디버깅
- ✅ TypeScript 타입 체크 활용
- ❌ 직접 DOM 조작 (Vue 방식 사용)
- ❌ 전역 상태 관리 대신 Pinia 사용
- ❌ 코드 리뷰 없이 main 브랜치 커밋

---

## 🚀 Amplifier 핵심 기능 활용

### 1. 🤖 Specialized Agents (전문 에이전트 시스템)

#### 주요 에이전트
**개발**: `zen-architect`, `modular-builder`, `bug-hunter`, `test-coverage`, `api-contract-designer`
**분석/최적화**: `security-guardian`, `performance-optimizer`, `database-architect`, `integration-specialist`, `analysis-engine`
**지식**: `insight-synthesizer`, `knowledge-archaeologist`, `concept-extractor`, `ambiguity-guardian`, `pattern-emergence`
**메타**: `subagent-architect`, `post-task-cleanup`, `content-researcher`, `amplifier-cli-architect`, `contract-spec-author`, `module-intent-architect`, `visualization-architect`

#### 필수 규칙 (MANDATORY)

**⚠️ 서브 에이전트 활용 강제성 - 다음 상황에서는 반드시 에이전트 사용 필수:**

1. **코드 설계/계획 필요** → `zen-architect` 사용 (절대 직접 설계 금지)
2. **기능 개발/구현** → `modular-builder` 사용 (절대 직접 코딩 금지)
3. **버그/문제 해결** → `bug-hunter` 사용 (절대 직접 디버깅 금지)
4. **테스트 전략** → `test-coverage` 사용 (절대 수동 테스트만 금지)
5. **보안 검증** → `security-guardian` 사용 (절대 보안 무시 금지)
6. **성능 최적화** → `performance-optimizer` 사용 (절대 임의 최적화 금지)
7. **API 설계** → `api-contract-designer` 사용 (절대 임의 설계 금지)

**작업 전 계획 수립 (MUST)**
- 사용할 에이전트, 실행 순서, 병렬 가능 여부, 전달 정보 결정
- 사용자 승인 필수
- **계획 없이 작업 시작 절대 금지**

**Task 도구 사용 (MUST)**
- ❌ 직접 코드 작성/분석
- ✅ 항상 Task 도구로 에이전트 실행

**병렬 실행 (PARALLEL MANDATE)**
- 의존성 없는 작업은 반드시 병렬 실행
- 예: `api-contract-designer` + `database-architect` (동시)
- 예: `security-guardian` + `test-coverage` + `performance-optimizer` (동시)

#### Amplifier 활용 방법

**주요 패턴**
- **설계→구현→테스트**: zen-architect → modular-builder → test-coverage → post-task-cleanup
- **디버깅→보안→최적화**: bug-hunter → security-guardian → performance-optimizer
- **분석→설계→검증**: analysis-engine → zen-architect → api-contract-designer
