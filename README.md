# HOIT Backend

프로젝트 협업 및 업무 관리 플랫폼 HOIT의 백엔드 팀 사이드 프로젝트입니다. 프로젝트·사용자 관리, WBS, 업무·이슈 추적, 댓글, 채팅 및 진행 현황 대시보드 기능을 개발했습니다. 상용 서비스 운영 실적을 의미하지 않으며, 개발 당시의 코드를 포트폴리오 목적으로 정리한 저장소입니다.

## 주요 포트폴리오

- **2025년 4~12월 · 팀 프로젝트 개인 기여** — Task Server를 중심으로 업무 관리 API, 서비스 간 TCP 연동, 대시보드 및 통계 배치를 개발했습니다. [개인 기여](#개인-기여-2tory)
- **2026년 12월 · AI 협업 개선** — 기존 통계 배치의 데이터 유실과 중복 저장을 실제 MySQL 환경에서 재현하고 안정성을 개선했습니다. 기준 검증 시나리오 4/9 → 9/9 통과, 추가 검증을 포함한 최종 48개 테스트 통과를 확인했습니다. [기술 문서](doc/dashboard-batch-reliability.md) · [AI 협업 개발 일지](doc/ai-collaboration-log.md)

## 기술 스택

- Node.js, TypeScript, NestJS v10
- MySQL, TypeORM, Redis, Bull (프로젝트 전체 기술 구성)
- NestJS Microservices (TCP), Swagger
- Turborepo, pnpm Workspace, Docker Compose

## 아키텍처

```mermaid
flowchart LR
    Client -->|HTTP REST| Gateway[Gateway Server]
    Gateway -->|TCP RPC| Task[Task Server]
    Gateway -->|TCP RPC| Core[Core Server]
    Task -->|프로젝트·멤버 정보 조회| Core
    Task --> DB[(MySQL)]
    Core --> DB
```

대표적인 업무 관리 요청 흐름을 단순화한 그림입니다. 전체 저장소에는 Gateway, Core, Task, Chat, Push, Log 서버와 공유 패키지(`packages/common-nestjs`)가 있습니다. 각 서버의 구현 완성도는 동일하지 않습니다.

## 개인 기여 (2Tory)

아래 내용은 2025년 4~12월 팀 프로젝트에서 Task Server를 중심으로 수행한 개인 기여입니다.

| 영역 | 구현 내용 |
| --- | --- |
| 업무 관리 | Task Server 초기 모듈 및 ERD 개선, WBS·업무·이슈·댓글·티켓 상태 변경 API |
| 서비스 통신 | Gateway와 Task Server 연동, Core Server 사용자·프로젝트·멤버·권한 조회 인터페이스 |
| 데이터 분석 | 업무 분포 추이, 지연 히트맵, 업무 영역 차트 |
| 통계 배치 | Cron 집계, 프로젝트·날짜별 기존 데이터 재생성 및 배열 단위 저장 |
| 유지보수 | TypeORM JOIN·삭제 상태 필터 개선, Service/Repository 책임 분리 |

### 주요 구현

**서비스 간 통신**에서 NestJS ClientProxy와 TCP 요청-응답 방식을 사용해 Task Server가 프로젝트와 멤버 정보를 조회하도록 연동했습니다. [관련 커밋](https://github.com/2Tory/hoit-backend/commit/0f11389af99fbc48aa5ae90c933b632d5db18272)

**통계 배치**에서 반복문 내 개별 저장을 배열 단위 저장으로 바꾸고, 같은 프로젝트·날짜의 기존 집계 데이터를 삭제한 뒤 재생성하도록 개선했습니다. [기존 구현 커밋](https://github.com/2Tory/hoit-backend/commit/8a9fbfda989af1cce9cb6ef13ac78631156109b4)

**대시보드**에서 프로젝트의 업무 지연 및 진행 현황을 조회할 수 있도록 통계 엔티티, API 및 Cron 집계를 구현했습니다. [관련 커밋](https://github.com/2Tory/hoit-backend/commit/abdf66fb908dcbc0085968352115a99c7a668ae2)

개인 기여는 [2Tory 커밋 내역](https://github.com/2Tory/hoit-backend/commits/develop/?author=2Tory)에서도 확인할 수 있습니다.

## 통계 배치 안정성 개선

> 개선 기간: 2026.12.08  
> AI 활용 도구: OpenAI Codex CLI, ChatGPT

Task Server는 매일 오전 9시(서울 기준) 또는 수동 요청으로 진행 중인 프로젝트의 업무 영역 차트와 지연 히트맵을 갱신합니다.

기존 방식에서는 히트맵 저장이 실패하면 기존 두 집계가 삭제된 뒤 새 차트만 남았고, 두 실행이 같은 프로젝트와 날짜를 동시에 처리하면 두 테이블에 중복 행이 생겼습니다. 이러한 문제를 격리된 MySQL 환경에서 재현하고 개선했습니다.

### 핵심 개선 사항

| 문제 | 개선 방법 |
| --- | --- |
| 데이터 유실 및 부분 저장 | 프로젝트별 TypeORM 트랜잭션 적용 |
| 배치 동시 실행 및 중복 저장 | 스키마별 MySQL Named Lock 적용 |
| 특정 프로젝트 실패로 인한 배치 중단 | 프로젝트별 롤백 및 장애 격리 |
| 통계 원본 조회 시점 불일치 | REPEATABLE READ 적용 |
| 커밋 결과 불확실성 | 불확실 상태 별도 분류 및 물리 DB 세션 폐기 |
| 서비스 간 실행 결과 전달 및 호환성 | 구조화된 실행 결과 반환 및 레거시 응답 지원 |

### AI 협업 개발 과정

Codex CLI와 ChatGPT를 활용하여 기존 코드 분석, 해결 방안 비교, 테스트 설계, 구현 및 코드 리뷰를 진행했습니다.

개발자는 중복 요청 처리 정책, 프로젝트별 장애 격리, 실패 복구 범위 및 동시성 제어 기술을 결정했습니다. AI가 작성한 코드는 실제 MySQL 통합 테스트와 별도 AI 세션을 활용한 독립 코드 리뷰를 통해 검증했습니다.

코드 리뷰에서는 기존 테스트가 모두 통과한 이후에도 커밋 결과 불확실성, Named Lock의 범위, Gateway 하위 호환성 문제를 추가로 발견했으며, 이를 개선하고 회귀 검증을 수행했습니다.

### 개선 및 검증 결과

| 검증 항목 | 개선 전 | 개선 후 |
| --- | --- | --- |
| 기준 검증 시나리오 | 4/9 통과 | 9/9 통과 |
| 저장 실패 시 기존 통계 | 유실 및 부분 저장 | 기존 데이터 보존 |
| 동시 실행 시 차트·히트맵 | 각각 2행 저장 | 각각 1행 저장 |
| 개별 프로젝트 실패 | 후속 프로젝트 미처리 | 롤백 후 나머지 프로젝트 처리 |

| 단계 | 실제 MySQL 통합 | 결과·오류 처리 | 전체 |
| --- | --- | --- | --- |
| RED | 4 통과 / 6 실패 | 1 통과 / 2 실패 | 5/13 통과 |
| GREEN | 11 통과 | 11 통과 | 22/22 통과 |
| REVIEW | 16 통과 | 32 통과 | 48/48 통과 |

MySQL 8.4.10 환경에서 검증했으며, 공유 패키지 빌드 및 Task·Gateway TypeScript 검사도 통과했습니다. 최종 독립 코드 리뷰에서는 신규 P0·P1 결함이 발견되지 않았으며, 혼합 버전 배포 시 전환 절차 준수를 조건으로 승인되었습니다.

최종 48개는 개별 Jest 테스트 수이며, 기준 시나리오 T01~T09는 모두 통과했습니다. 검증 범위는 실제 MySQL과 Mock·컨트롤러 테스트로 구성됩니다. 본 개선은 상용 서비스 운영 환경에서 수행한 작업이 아닙니다.

### 상세 문서

- [통계 배치 안정성 개선 상세 기술 문서](doc/dashboard-batch-reliability.md)
- [AI 협업 개발 일지 및 기술적 의사결정](doc/ai-collaboration-log.md)
- [테스트 실행 및 검증 기록](apps/task-server/test/README.md)

## 디렉터리 구조

- `apps/gateway-server`: 외부 API 진입점
- `apps/core-server`: 사용자·프로젝트 등 핵심 도메인
- `apps/task-server`: 업무 관리 및 통계
- `apps/chat-server`, `apps/push-server`, `apps/log-server`: 채팅·푸시·로그 관련 서비스
- `packages/common-nestjs`: 공유 DTO, 유틸리티 및 공통 코드
- `doc/`: 기술 문서

## 로컬 개발 환경

Node.js 18 이상(기존 프로젝트 기준), pnpm 8.9.0, Docker Compose가 필요합니다. 최신 지원 런타임으로의 업그레이드는 별도 검토가 필요합니다.

1. 루트의 `.env.example`을 `.env`로 복사하고 로컬 MySQL 계정과 비밀번호를 입력합니다.
2. 각 앱의 예시 파일을 복사합니다.

```bash
cp .env.example .env
for app in core gateway chat log push task; do
  cp "apps/${app}-server/.env.example" "apps/${app}-server/.env.development"
done
```

3. 각 앱의 DB 접속 정보와 내부 인증 키, 해시 키 및 JWT 시크릿을 새 로컬 값으로 설정합니다. DB 계정은 Docker Compose 설정과 일치시킵니다. Core와 Task 등 내부 호출에 사용하는 키 및 Gateway/Chat의 JWT 검증 값은 해당 로컬 환경에서 일치하도록 구성합니다.
4. `docker compose up -d` 실행 후 MySQL에 필요한 스키마(core, task, log, push)를 생성하고 앱의 DB 계정에 필요한 권한을 부여합니다. 검색 기능에는 별도의 Elasticsearch 설정이 필요할 수 있습니다.
5. 의존성을 설치하고 개발 서버를 실행합니다.

```bash
pnpm install
pnpm dev
```

`pnpm dev`는 기존 스크립트에 따라 관련 포트를 정리합니다. 실행 전에 다른 프로젝트가 해당 포트를 사용 중인지 확인하시기 바랍니다. 로컬 실행 절차는 기존 설정을 바탕으로 정리했으며 전체 서비스의 빌드 및 실행은 재검증하지 않았습니다.

## 보안 및 프로젝트 상태

실제 인증정보 대신 예시 설정 파일을 제공합니다. 기존 Git 이력에는 과거 설정이 남아 있을 수 있으며, 현재 운영 가능한 배포 환경을 제공하지 않습니다. [보안 안내](SECURITY.md)를 참고하시기 바랍니다.
