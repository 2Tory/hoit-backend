# HOIT 통계 배치 안정성 개선

HOIT는 프로젝트 협업과 업무 관리를 위한 백엔드 팀 사이드 프로젝트입니다. 이 사례는 Task Server가 만드는 **업무 영역 차트와 지연 히트맵**의 저장 원자성, 배치 동시 실행 제어, 프로젝트별 장애 격리를 다룹니다. 실제 서비스 운영 단계까지 진행하지 않았으며, 아래 결과는 격리된 MySQL과 코드 수준 테스트에서 관찰한 내용입니다.

## 기존 구조와 실패 재현

매일 오전 9시(서울 기준)의 Cron과 Gateway의 수동 HTTP 요청이 같은 Task 배치 메서드에 도달합니다. 수동 요청은 NestJS TCP 패턴 `dashboard.cron.delayheatmap.taskchart`를 사용합니다. Task는 Core에 진행 중인 프로젝트 목록을 요청하고, 프로젝트마다 당일 차트와 히트맵을 삭제한 뒤 콘텐츠와 티켓을 조회해 새 집계를 순차 저장합니다. 두 진입점과 프로젝트·날짜 단위 교체 방식은 개선 후에도 유지됩니다. [Task TCP 컨트롤러](../apps/task-server/src/modules/dashboard/controller/dashboard.controller.ts) · [Core 프로젝트 컨트롤러](../apps/core-server/src/modules/project/controller/project.controller.ts)

```mermaid
flowchart LR
    Cron["Task Cron · 서울 09:00"] --> Batch["기존 Task 통계 배치"]
    Gateway["Gateway 수동 요청"] -->|TCP| Batch
    Batch --> Core["Core에서 진행 중 프로젝트 조회"]
    Core --> Delete["프로젝트별 당일 차트·히트맵 삭제"]
    Delete --> Chart["진행 업무 조회 · 새 차트 저장"]
    Chart --> Heatmap["지연 업무 조회 · 새 히트맵 저장"]
```

기존 배치는 두 결과 테이블의 삭제와 저장을 묶는 프로젝트 트랜잭션 없이 실행됐고, 여러 실행이 동시에 들어오는 것을 조정하는 락도 없었습니다. 순차 실행에서 기존 행을 교체하는 것과, 저장 중간 실패나 동시 실행에서도 같은 계약을 보장하는 것은 별개의 문제입니다.

| RED 시나리오 | 재현 방법 | 관찰한 DB 상태 |
| --- | --- | --- |
| T03 · 집계 결과 유실 | MySQL 트리거로 특정 히트맵 INSERT를 거부 | 기존 차트와 히트맵이 삭제된 뒤 새 차트 1행만 남음 |
| T04 · 중복 저장 | 별도 MySQL 세션 두 개를 첫 차트 INSERT 직전의 게이트로 제어 | 두 번째 실행도 Core를 호출하고 INSERT 단계에 진입. 차트와 히트맵 각각 2행이 남음 |
| T05 · 장애 전파 | A, B, C를 처리하면서 B의 히트맵 INSERT를 거부 | A는 새 결과, B는 새 차트와 빈 히트맵, C는 이전 결과. 구조화된 실행 결과 없음 |

이 실험에서 유실된 대상은 재생성 가능한 **통계 결과 행**입니다. 원본 업무·티켓의 저장 흐름, 기존 집계 규칙과 이전 날짜의 통계는 변경 범위에서 제외했습니다. [RED 실행 기록](../apps/task-server/test/README.md#개선-전-실행-기록)

## 동시성 제어와 트랜잭션 선택

트랜잭션은 한 프로젝트의 두 집계를 함께 교체하는 데 사용하고, Named Lock은 같은 MySQL 스키마를 대상으로 실행되는 배치의 진입을 조정하는 데 사용합니다. 아래 비교는 각 방식이 다루는 문제와 전제 조건을 기준으로 정리했습니다.

| 방식 | 제공하는 보장 | 이 배치에 적용할 때의 고려사항 |
| --- | --- | --- |
| 프로젝트별 트랜잭션 | 삭제와 두 결과 저장을 함께 커밋하거나 롤백 | 저장 원자성과 장애 격리를 제공. 배치 진입 자체와 Core 조회의 중복은 별도 조정 필요 |
| 배치 전체 단일 트랜잭션 | 전체 프로젝트의 변경을 한 번에 커밋하거나 롤백 | 뒤쪽 프로젝트 하나의 실패가 앞선 프로젝트의 성공까지 취소할 수 있고 트랜잭션 유지 범위가 배치 전체로 늘어남 |
| MySQL Named Lock | 같은 서버의 동일 키로 세션 간 배치 진입 조정 | 쓰기에 사용하는 MySQL에서 락을 관리하고 대기 시간 0으로 경합을 처리. 락 소유 세션의 유지·반환·폐기가 정확해야 하며, 범위는 MySQL 서버 인스턴스 |
| Redis 분산 락 | 같은 Redis 락을 사용하는 실행 주체 간 진입 조정 | MySQL 인스턴스가 여러 개인 경우에도 별도 조정 지점을 둘 수 있음. 임대 만료, 갱신, 소유자 확인과 해제 정책이 필요하며 MySQL 저장의 원자성에는 여전히 트랜잭션이 필요 |

배치의 쓰기 대상이 같은 MySQL 스키마에 있고 배치 전체의 동시 진입을 막는 것이 목표여서, 구현은 **스키마별 Named Lock 하나와 프로젝트별 트랜잭션**을 결합합니다. 락은 대상 목록을 조회하기 전에 획득하고, 트랜잭션은 프로젝트 하나를 교체하는 동안만 유지합니다. Redis 락은 설계 대안이며 구현·비교 측정에 포함하지 않았습니다. [배치 서비스 구현](../apps/task-server/src/modules/dashboard/service/dashboard.service.ts)

## 개선 후 실행 흐름

```mermaid
flowchart TD
    Cron["Task Cron"] --> Batch["공통 Task 배치 메서드"]
    Manual["Gateway 수동 요청 · TCP"] --> Batch
    Batch --> Session["MySQL QueryRunner 연결 · 스키마 확인"]
    Session --> Lock{"GET_LOCK · 대기 0초"}
    Lock -->|경합| Skip["SKIPPED · 연결 반환"]
    Lock -->|락 획득| Core["Core에서 진행 중 프로젝트 조회"]
    Lock -->|획득 오류| LockError["FAILED · 연결 상태에 따라 반환 또는 폐기"]
    Core --> Project["프로젝트별 REPEATABLE READ"]
    Project --> Replace["당일 두 집계 삭제 · 원본 조회 · 두 결과 저장"]
    Replace -->|커밋 확인 또는 정상 롤백| More{"다음 프로젝트"}
    More -->|있음| Project
    More -->|없음| Release["같은 세션에서 락 해제 · 연결 반환"]
    Replace -->|커밋 확인 실패 또는 롤백 실패| Discard["배치 중단 · 물리 세션 폐기"]
    Core -->|목록 조회 오류| Release
    Release -->|해제 확인 실패| Discard
    Release --> Result["상태·집계 건수 반환"]
    Discard --> Result
```

세 Repository는 락을 소유한 `QueryRunner.manager`에서 가져옵니다. 각 프로젝트는 같은 날짜의 두 결과를 삭제하고, 차트와 히트맵을 계산해 같은 트랜잭션으로 저장합니다. 처리 대상 프로젝트에 집계할 원본이 없으면 두 기존 결과가 제거됩니다. 대상 목록에 없는 프로젝트와 다른 날짜의 행은 삭제 조건에 포함되지 않습니다. [배치 서비스 구현](../apps/task-server/src/modules/dashboard/service/dashboard.service.ts) · [T02·T07·T08 검증](../apps/task-server/test/dashboard-batch.integration.spec.ts)

### REPEATABLE READ와 대조 실험

차트와 히트맵은 콘텐츠·티켓을 각각 일반 SELECT로 읽습니다. `REPEATABLE READ`에서는 같은 InnoDB 트랜잭션의 두 일관 읽기가 첫 일관 읽기에서 만들어진 스냅샷을 공유합니다. 기준 시각과 읽기 스냅샷의 적용 단위는 서로 다릅니다. 서울 기준 집계 날짜는 한 배치에서 공통으로 사용하고, 읽기 스냅샷은 프로젝트별 트랜잭션에서 만들어집니다.

통합 테스트는 첫 원본 SELECT를 마친 뒤 차트 INSERT 직전에서 실행을 멈춥니다. 별도 세션에서 업무를 완료 상태로 바꾸고 커밋이 끝난 뒤 게이트를 엽니다. 해당 업무는 변경 전에는 진행 중이며 마감일이 지난 상태입니다.

| 격리 수준 | 첫 실행 결과 | 테스트 결과 |
| --- | --- | --- |
| `REPEATABLE READ` | 차트에 진행 업무 1건, 히트맵에 지연 업무 1건. 다음 배치에서 완료 상태가 반영되어 두 결과가 비워짐 | 통과 |
| `READ COMMITTED` 대조 실행 | 먼저 읽은 차트는 진행 업무 1건, 나중에 읽은 히트맵은 빈 배열 | 동일 스냅샷 단언 실패 |

대조 실험에서는 격리 수준만 임시로 바꿨으며 최종 코드는 `REPEATABLE READ`를 사용합니다. [스냅샷 테스트](../apps/task-server/test/dashboard-batch.integration.spec.ts) · [대조 실행 기록](../apps/task-server/test/README.md#리뷰-대응-및-추가-검증)

### 프로젝트별 장애 격리와 결과 계약

일반 저장 오류가 발생하면 해당 프로젝트의 두 결과를 롤백한 뒤 다음 프로젝트로 진행합니다. T05에서는 A와 C의 새 결과가 저장되고 B의 기존 두 결과가 보존됐습니다. 트랜잭션 시작이나 롤백에 실패하거나 연결 유실로 판단되면 배치를 중단합니다. 이미 커밋이 확인된 앞선 프로젝트의 결과는 유지됩니다.

| 상태 | 반환 조건 |
| --- | --- |
| `SUCCESS` | 대상이 없거나 모든 프로젝트의 커밋을 확인함 |
| `PARTIAL_FAILURE` | 단위 프로젝트 저장 실패를 격리하고 끝까지 진행했으며 성공과 실패가 함께 있음 |
| `FAILED` | 프로젝트가 모두 실패했거나 배치 자체 오류가 발생함. 앞서 확인된 성공 건수는 유지될 수 있음 |
| `SKIPPED` | 동일 키의 락을 다른 세션이 보유하여 대상 조회 없이 종료함 |

전체 대상 수는 **확인된 성공 + 확인된 실패 + 커밋 불확실 + 미처리**의 합입니다. `commitUnknownCount`와 `unprocessedProjects`가 생략된 경우에는 0으로 해석합니다. [공유 결과 계약](../packages/common-nestjs/libs/response/task/dashboard/dashboard-batch-result.ts) · [T05·T06 검증](../apps/task-server/test/dashboard-batch.integration.spec.ts)

### 커밋 결과 불확실성

`commitTransaction()` 호출의 오류만으로는 MySQL이 변경을 저장했는지 판단할 수 없습니다. 이 경우 서비스는 `FAILED / PROJECT_COMMIT_UNKNOWN`을 반환하고 해당 프로젝트를 `commitUnknownProjectUids`와 `commitUnknownCount`에 기록합니다. 이후 프로젝트는 시작하지 않고 현재 물리 연결을 폐기합니다.

통합 테스트는 **실제 네트워크 장애를 재현하는 대신 커밋 호출 경계에 오류를 주입**합니다. A를 먼저 커밋한 뒤 B의 커밋을 제어하고, 독립 세션에서 결과 행을 확인합니다.

| B의 오류 주입 시점 | 실제 DB에서 확인한 B의 결과 | 두 경우에 공통으로 반환된 집계 |
| --- | --- | --- |
| MySQL에 COMMIT을 보내기 직전 | 기존 차트와 히트맵 유지 | A 성공 1, B 커밋 불확실 1, 확인된 실패 0, C 미처리 1 |
| 실제 COMMIT 완료 후 호출자에게만 오류 반환 | 새 차트와 히트맵 유지 | A 성공 1, B 커밋 불확실 1, 확인된 실패 0, C 미처리 1 |

A의 새 결과와 C의 기존 결과는 두 경우 모두 유지됐습니다. 오류 주입 위치는 테스트가 알고 있으며, 배치 코드에는 커밋 성공 여부를 알려주지 않습니다. [커밋 불확실성 통합 테스트](../apps/task-server/test/dashboard-batch.integration.spec.ts)

### 스키마별 락과 물리 세션 관리

- QueryRunner의 현재 스키마를 `DATABASE()`로 읽고 `lower_case_table_names`에 맞춰 이름을 정규화합니다. 해당 문자열의 SHA-256 해시를 Base64URL로 표현해 접두어와 함께 64자 키를 만듭니다. 같은 MySQL 인스턴스에서 같은 스키마는 같은 키를 사용합니다.
- 같은 물리 세션에서 `GET_LOCK(key, 0)`과 `RELEASE_LOCK(key)`을 실행합니다. 획득 결과 0은 경합으로 처리하며, 락을 얻기 전에 Core 요청이나 집계 변경을 시작하지 않습니다. 락의 수명은 프로젝트 트랜잭션과 별개입니다.
- 정상 경로는 락을 해제한 뒤 QueryRunner를 풀에 반환합니다. 커밋·롤백이나 락 상태를 확인할 수 없으면 mysql2의 `PoolConnection.destroy()`로 물리 연결을 폐기합니다. 구현은 TypeORM 0.3.25의 MySQL QueryRunner가 연결 객체를 반환하는 동작과 mysql2 3.14.2의 풀 동작에 의존합니다.
- 실제 MySQL 테스트는 롤백 오류를 주입하기 전에 같은 세션에서 미커밋 차트 변경을 관찰합니다. 이후 기존 두 집계 보존, 후속 프로젝트 미실행, QueryRunner 미반환, 풀의 새 연결 ID, 별도 세션의 동일 락 재획득을 확인합니다. 별도 테스트에서는 락 해제 호출 실패 후 연결 교체를 확인합니다.

[세션·락 구현](../apps/task-server/src/modules/dashboard/service/dashboard.service.ts) · [세션 폐기 통합 테스트](../apps/task-server/test/dashboard-batch.integration.spec.ts)

### Gateway와 Cron의 오류 처리

구버전 Task의 값 없는 응답에는 기존 HTTP 200 상태와 성공 메시지를 유지하고 프로젝트별 결과는 채우지 않습니다. 새 Task의 구조화된 결과는 네 상태 모두 HTTP 200의 `data`에 담습니다. 상태가 목록에 없거나 집계 건수가 맞지 않는 등 응답 형식이 잘못되면 HTTP 502로 처리합니다. 현재 검증은 필드와 건수 구조를 확인하며, 상태와 건수의 모든 의미적 조합까지 검사하지는 않습니다. [Gateway 컨트롤러](../apps/gateway-server/src/modules/dashboard/controller/dashboard.controller.ts) · [결과·오류 테스트](../apps/task-server/test/dashboard-result.spec.ts)

Cron 콜백은 배치 메서드의 예상 밖 Promise rejection을 직접 처리합니다. 신규 배치 로그는 오류 코드와 건수를 남기며, DB 오류 원문과 프로젝트 UID 목록을 기록하지 않습니다. 이 변경의 로그 정제 범위는 신규 배치 로그입니다. [Task 배치 서비스](../apps/task-server/src/modules/dashboard/service/dashboard.service.ts)

## 테스트 환경과 단계별 검증

| 검증 범위 | 구성과 관찰 대상 |
| --- | --- |
| 실제 MySQL 통합 | Docker Compose의 MySQL 8.4.10과 InnoDB를 사용합니다. 실행별 Compose 프로젝트, 루프백 포트, 임시 자격증명과 tmpfs를 사용하고, 같은 컨테이너에 스키마 분리 검증용 DB를 추가합니다. 쓰기·관찰·경합에 별도 DataSource를 쓰고 서버 UUID와 연결 ID로 필요한 세션 관계를 확인합니다. 집계 INSERT 오류는 실제 트리거로 유발하며, 커밋·롤백·락 해제 오류 중 일부는 실제 DB 연결을 사용하되 호출 경계에 주입합니다. Core의 프로젝트 목록은 테스트 대역으로 공급합니다. |
| 결과·오류 처리 | DB 호출과 Core 응답을 Mock으로 제어하고 Task·Gateway 컨트롤러를 직접 호출합니다. 레거시 응답, 네 상태의 응답 본문, 잘못된 페이로드, 락 반환값, Cron rejection과 로그 정제를 다룹니다. HTTP·TCP 네트워크를 띄우는 E2E 검증은 수행하지 않았습니다. |

테스트용 DataSource는 서버 ID, DB 이름, MySQL 버전과 저장 엔진을 확인하고 빈 스키마에서만 테이블을 만듭니다. 종료 스크립트는 해당 실행의 Compose 프로젝트를 정리하며, 최종 실행과 격리 수준 대조 실행에서 컨테이너·네트워크 제거가 기록됐습니다. [테스트 DB 가드](../apps/task-server/test/support/dashboard-test-db.ts) · [실행 스크립트](../apps/task-server/test/run-dashboard-mysql.sh)

| 단계 | 기준 시나리오 T01~T09 | 실제 MySQL 개별 케이스 | 결과·오류 개별 케이스 | 전체 개별 케이스 |
| --- | --- | --- | --- | --- |
| RED | 4 통과 / 5 실패 | 4 통과 / 6 실패 | 1 통과 / 2 실패 | 13개 중 5 통과 |
| GREEN | 9 통과 | 11 통과 | 11 통과 | 22개 통과 |
| REVIEW 대응 | 9 통과 | 16 통과 | 32 통과 | 48개 통과 |

T01~T09는 동작 요구사항을 묶은 **9개 기준 시나리오**입니다. 예를 들어 T06은 통합 테스트와 결과·오류 테스트에 걸쳐 있고, T09는 정상 종료와 Core 예외 종료를 각각 실행합니다. REVIEW의 48개는 GREEN의 22개에 26개 케이스를 추가한 수입니다. 공유 패키지 빌드와 Task·Gateway TypeScript 검사도 통과했습니다. 이 수치는 해당 배치의 검증 범위를 나타내며 전체 서비스 무결성이나 코드 커버리지 수치를 측정한 결과는 없습니다. 최종 독립 리뷰는 신규 P0·P1 없이 혼합 버전 전환 조건을 둔 **조건부 승인**이었습니다. [테스트 실행 방법과 단계별 기록](../apps/task-server/test/README.md)

## 커밋 이력

| 단계 | 변경 내용 | 커밋 |
| --- | --- | --- |
| 기존 프로젝트 | 안정성 개선 전 코드 기준 | [`1b236fc`](https://github.com/2Tory/hoit-backend/commit/1b236fc57d8e7b8c628e7666bd162d00b6bd6e97) |
| RED | 실제 MySQL 실패 재현 및 결과 전달 테스트 기준선 | [`1d16467`](https://github.com/2Tory/hoit-backend/commit/1d1646745452873da4b67cec6be255f1173b6778) |
| GREEN | Named Lock, 프로젝트 트랜잭션, 결과 전달 및 연결 폐기 | [`30be22a`](https://github.com/2Tory/hoit-backend/commit/30be22a046acafa89fd62bbfa2fc0395ed6bf99c) |
| REVIEW 대응 | 커밋 불확실성, 스키마별 키, Gateway 호환성과 추가 검증 | [`7e12b78`](https://github.com/2Tory/hoit-backend/commit/7e12b78fc5f56b4549ff115830f1e3d6c43384cb) |

## 배포·롤백 시 주의사항과 후속 과제

`1b236fc`의 배치는 락 없이 실행되고 `30be22a`는 고정 키를 사용합니다. `7e12b78`의 스키마별 키는 GREEN의 고정 키와 달라 혼합 버전이 같은 스키마에서 동시에 실행될 수 있습니다. 향후 배포·롤백에서는 같은 스키마의 기존 버전에 대한 Cron·수동 배치 진입을 중지하고, 진행 중인 실행이 끝난 뒤 전환할 버전의 배치를 재개해야 합니다. 이 전환 절차는 실제 운영에서 수행하지 않았습니다. [혼합 버전 전환 기록](../apps/task-server/test/README.md#혼합-버전-배포)

- **DB 스키마와 실행 계획**은 향후 운영에 앞서 확인할 항목입니다. 결과 테이블의 프로젝트·날짜 삭제 조건에 맞는 인덱스가 있는지 확인하고, 대표 데이터량에서 트랜잭션의 잠금 범위와 비용을 검증할 수 있습니다.
- **드라이버 업그레이드** 시 활성 트랜잭션 연결 폐기, 풀 재사용, 락 재획득 테스트를 다시 확인해야 합니다. Named Lock의 조정 범위는 같은 MySQL 서버이므로 다중 쓰기 인스턴스 구성에서는 별도의 조정 설계가 필요합니다.
- **범위 밖 과제**로 WBS 경합, 기존 인가, 과거 날짜 복구, 자동 재시도, RPC 타임아웃과 Task Server 전체 SQL 로깅 정책을 남겼습니다.
