# HOIT Backend

프로젝트 협업 및 업무 관리 플랫폼 HOIT의 백엔드 팀 사이드 프로젝트입니다. 프로젝트·사용자 관리, WBS, 업무·이슈 추적, 댓글, 채팅 및 진행 현황 대시보드 기능을 개발했습니다. 상용 서비스 운영 실적을 의미하지 않으며, 개발 당시의 코드를 포트폴리오 목적으로 정리한 저장소입니다.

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

2025.04~2025.12 커밋 기준, Task Server를 중심으로 다음 기능에 기여했습니다.

| 영역 | 구현 내용 |
| --- | --- |
| 업무 관리 | Task Server 초기 모듈 및 ERD 개선, WBS·업무·이슈·댓글·티켓 상태 변경 API |
| 서비스 통신 | Gateway와 Task Server 연동, Core Server 사용자·프로젝트·멤버·권한 조회 인터페이스 |
| 데이터 분석 | 업무 분포 추이, 지연 히트맵, 업무 영역 차트 |
| 통계 배치 | Cron 집계, 프로젝트·날짜별 기존 데이터 재생성 및 배열 단위 저장 |
| 유지보수 | TypeORM JOIN·삭제 상태 필터 개선, Service/Repository 책임 분리 |

### 주요 구현과 개선 과제

**서비스 간 통신:** NestJS ClientProxy 및 TCP 요청-응답 방식을 통해 Task Server에서 프로젝트와 멤버 정보를 조회합니다. [관련 커밋](https://github.com/2Tory/hoit-backend/commit/0f11389af99fbc48aa5ae90c933b632d5db18272)

**통계 배치:** 반복문 내 개별 저장을 배열 단위 저장으로 변경하고, 같은 프로젝트·날짜의 기존 집계 데이터를 삭제 후 재생성하도록 개선했습니다. 순차 재실행 시 중복 생성 위험을 줄이는 방식이며, 동시 실행 안전성과 삭제·저장 사이의 원자성은 추가 개선 과제입니다. [관련 커밋](https://github.com/2Tory/hoit-backend/commit/8a9fbfda989af1cce9cb6ef13ac78631156109b4)

**대시보드:** 프로젝트의 업무 지연 및 진행 현황을 조회할 수 있도록 통계 엔티티, API 및 Cron 집계를 구현했습니다. [관련 커밋](https://github.com/2Tory/hoit-backend/commit/abdf66fb908dcbc0085968352115a99c7a668ae2)

개인 기여는 [2Tory 커밋 내역](https://github.com/2Tory/hoit-backend/commits/develop/?author=2Tory)에서도 확인할 수 있습니다.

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

`pnpm dev`는 기존 스크립트에 따라 관련 포트를 정리합니다. 다른 프로젝트가 해당 포트를 사용 중인지 먼저 확인하세요. 로컬 실행 절차는 기존 설정을 바탕으로 정리했으며 전체 서비스의 빌드 및 실행은 재검증하지 않았습니다.

## 보안 및 프로젝트 상태

실제 인증정보 대신 예시 설정 파일을 제공합니다. 기존 Git 이력에는 과거 설정이 남아 있을 수 있으며, 현재 운영 가능한 배포 환경을 제공하지 않습니다. [보안 안내](SECURITY.md)를 참고하세요.
