# Task 통계 배치 테스트

저장소 루트에서 실행합니다. 결과·오류 스위트는 Mock과 컨트롤러 직접 호출을 사용합니다. MySQL 통합 스위트에는 Bash, OpenSSL, Docker Desktop 또는 동일한 Docker Compose 환경이 필요합니다. 두 스위트의 검증 범위와 케이스 수는 상세 문서에 정리했습니다. [통계 배치 안정성 개선](../../../doc/dashboard-batch-reliability.md)

```bash
corepack pnpm --version
CI=true corepack pnpm install --frozen-lockfile --reporter=append-only
corepack pnpm --filter common-nestjs build
corepack pnpm --filter hoit-task-server exec jest --config test/jest.dashboard-result.json --runInBand
bash apps/task-server/test/run-dashboard-mysql.sh
```

실행마다 별도의 Compose 프로젝트, tmpfs MySQL 데이터 디렉터리, 임의의 루프백 포트, 테스트 전용 DB 및 자격증명을 사용합니다. 보조 스키마는 동일한 테스트 컨테이너에서만 생성하며 테스트 사용자에게 해당 스키마 권한을 부여합니다. DataSource는 테스트 전용 설정으로 연결한 뒤 서버 ID, DB 이름, MySQL 버전을 확인하고 빈 스키마에만 테이블을 생성합니다. 종료 시 이 실행의 Compose 프로젝트를 내리고 컨테이너와 네트워크가 제거됐는지 확인합니다. 실제 Nest 서버, Core, Redis, Bull은 구동하지 않습니다.

## 실행 결과 계약

서비스는 공유 패키지의 `DashboardBatchResult`를 반환합니다. 기준선 테스트는 독립적인 기대값을 사용하고 실제 반환값의 구조를 런타임에서 검증합니다.

| 상태 | 의미 |
|---|---|
| `SUCCESS` | 전부 성공하거나 대상 프로젝트 없음 |
| `PARTIAL_FAILURE` | 일부 프로젝트 실패, 나머지 성공 |
| `FAILED` | 전부 실패하거나 배치 자체 오류 |
| `SKIPPED` | 다른 실행이 락을 보유 |

`date`는 서울 기준 집계 날짜 문자열입니다. `totalProjects`는 `successfulProjects`, `failedProjects`, `commitUnknownCount`, `unprocessedProjects`의 합입니다. 선택적 건수 필드가 생략되면 0으로 해석합니다. `failedProjectUids`에는 확인된 실패를, `commitUnknownProjectUids`에는 커밋 결과를 확인할 수 없는 프로젝트를 담습니다. 대상 목록을 얻기 전에 건너뛰거나 실패하면 집계 수는 0, 실패 프로젝트 목록은 빈 배열입니다. 구조화된 Task 결과는 HTTP 200 응답의 `data`에 담습니다. 레거시 Task의 빈 응답은 기존 메시지와 HTTP 200으로 반환하고, 형식이 잘못된 값은 HTTP 502로 처리합니다. DB 오류 메시지, 원본 SQL과 스택은 응답 데이터에 포함하지 않습니다.

T03의 MySQL 트리거는 지정된 fixture 제목의 INSERT만 거부합니다. T04는 두 세션의 첫 차트 INSERT 직전에 Promise Gate를 걸고 장벽과 종료를 관찰합니다. T09는 첫 실행의 풀 크기를 1로 제한하여 배치 종료 전후 `CONNECTION_ID()`가 동일한지 확인합니다. 그 연결을 유지한 채 다른 세션에서 다음 배치를 실행합니다.

## 개선 전 실행 기록

2026-12-08, `develop`의 `1b236fc` 기준입니다. MySQL `VERSION()`은 8.4.10을 반환했고 테스트용 11개 테이블의 InnoDB 엔진을 확인했습니다. 통합 스위트 4 PASS / 6 FAIL, 결과 전달 스위트 1 PASS / 2 FAIL입니다. 최종 실행에 컴파일·설정·fixture 차단은 없었습니다.

| 시나리오 | 결과 | 관찰 |
|---|---|---|
| T01 | PASS | 진행 업무 2건, 지연 업무 1건. 자정 정각 마감은 히트맵에서 제외. |
| T02 | PASS | 순차 재실행에서 논리 중복 없음. 완료된 업무의 이전 결과 제거. |
| T03 | FAIL | 트리거가 히트맵 INSERT를 거부함. 기존 차트와 히트맵이 삭제되고 새 차트 1행만 남음. |
| T04 | FAIL | B가 Core를 1회 호출하고 INSERT 장벽까지 진입함. 차트 2행, 히트맵 2행의 논리 중복. 0초 Named Lock SQL 미실행. |
| T05 | FAIL | A는 새 결과, B는 새 차트와 빈 히트맵, C는 이전 결과. 배치 결과는 `undefined`. |
| T06 | FAIL | 전체 실패와 Core 오류에서 구조화된 결과 없음. Task 핸들러의 결과 전달 단독 검증은 통과. Gateway는 응답의 `data`에 결과를 전달하지 않음. |
| T07 | PASS | 이전 날짜와 다른 프로젝트의 기존 행 보존. |
| T08 | PASS | 원본이 없으면 당일 행 삭제. 대상 프로젝트가 없으면 기존 행 유지. |
| T09 | FAIL | 정상·Core 예외 두 경우 모두 A의 물리 세션이 유지됨을 확인했지만, 현재 배치는 락을 획득하지 않아 B가 건너뛰지 않고 구조화된 실행 결과도 없음. |

초기 환경 확인에서는 Docker 소켓·레지스트리 접근이 샌드박스에서 차단돼 승인 실행으로 전환했습니다. 테스트 전용 환경 없이 실행한 검사는 DB 연결 전에 설정 가드에서 종료됐습니다. 최초 컨테이너 실행은 실행 중 스크립트를 편집한 결과 셸 파싱 오류로 Jest에 도달하지 못했습니다. 스크립트 정리 후 다시 실행했고 두 컨테이너 및 각 전용 네트워크 제거를 확인했습니다.

## GREEN 실행 기록

같은 MySQL 8.4.10에서 InnoDB 테이블 11개를 확인했습니다. T01~T09는 9 PASS / 0 FAIL / 0 BLOCKED이며, Jest 통합 11개와 결과·오류 테스트 11개가 모두 통과했습니다.

- T03의 히트맵 INSERT가 실패한 뒤 기존 차트와 히트맵의 PK 및 값이 그대로 유지됐습니다.
- T04의 두 번째 세션은 첫 실행의 게이트가 닫힌 동안 0초 Named Lock 획득을 시도하고 건너뛰었습니다. Core 호출 없이 차트·히트맵이 한 세트만 남았습니다.
- T05의 A와 C는 새 결과를 커밋했고 B는 두 기존 결과를 보존했습니다. 배치 응답은 `PARTIAL_FAILURE`였습니다.
- T09는 정상 종료와 Core 예외 경로 모두 첫 세션의 물리 연결을 유지한 채 두 번째 실행이 같은 락을 다시 획득했습니다.
- 별도의 MySQL 테스트에서 락 해제 SQL 실행 전에 오류를 주입했습니다. 이전 물리 연결이 제거됐고 다른 세션이 동일 락 이름을 획득했습니다.

추가 단위 테스트는 락 획득 NULL·SQL 오류, 경쟁으로 인한 무작업 종료, 롤백 실패 후 배치 중단, 락 해제 0·NULL·SQL 오류, 풀 반환 오류를 검증합니다. Task와 Gateway의 빌드용 TypeScript 설정도 `--noEmit` 검사에 통과했습니다. 초기 GREEN 실행에서 Cron 콜백과 QueryRunner 스파이의 타입 불일치를 수정했고, MySQL 실제 검증에서 확인한 락 함수 BIGINT 문자열 반환을 처리했습니다.

## 세션과 실행 결과

`DashboardService`는 락을 사용할 QueryRunner에서 현재 스키마와 MySQL 식별자 대소문자 설정을 읽습니다. 같은 스키마를 쓰는 인스턴스는 스키마의 SHA-256 해시로 만든 64자 락 이름을 공유합니다. 락을 얻은 QueryRunner에서 프로젝트마다 `REPEATABLE READ` 트랜잭션을 열고 두 원본 조회에 동일한 InnoDB 읽기 스냅샷을 사용합니다. `commitTransaction()`이 reject하면 `PROJECT_COMMIT_UNKNOWN`으로 배치를 중단하고 세션을 폐기합니다. 이미 확인된 프로젝트의 커밋은 유효하고, 아직 시작하지 않은 프로젝트는 `unprocessedProjects`로 보고합니다. `batchError`는 최초 배치 오류 단계를 표시합니다.

TypeORM 0.3.25의 MySQL QueryRunner는 `connect()`에서 드라이버 연결 객체를 반환하고, `release()`는 풀에 돌려줍니다. TypeORM에는 일반 QueryRunner용 강제 폐기 API가 없어, 락이나 트랜잭션 상태가 불확실하면 mysql2 3.14.2의 `PoolConnection.destroy()`를 사용합니다. TypeORM의 비공개 커넥션 필드에 접근하지 않으며, MySQL QueryRunner가 mysql2 연결을 반환한다는 동작에 의존합니다. 드라이버 교체·업그레이드 시 물리 세션 폐기 테스트를 재검증해야 합니다.

### 혼합 버전 배포

`1b236fc`의 Task 배치는 락을 사용하지 않았고 `30be22a`는 모든 스키마에 하나의 고정 키를 사용합니다. 개선 버전의 스키마별 키는 GREEN 버전의 고정 키와도 다릅니다. 두 버전의 Task 배치가 겹치면 동일 스키마에서 동시 실행될 수 있습니다. 배포와 롤백 시 동일 스키마를 쓰는 구버전의 Cron 및 수동 배치를 중지하고 진행 중인 실행이 끝난 뒤 새 버전에서 실행을 재개해야 합니다. Gateway 호환 처리는 레거시 응답을 읽는 경로에 적용됩니다.

### 리뷰 대응 및 추가 검증

- 커밋 확인 실패를 별도 집계하고, 락 키를 스키마 단위로 분리했습니다. Gateway는 레거시 빈 응답과 잘못된 응답을 구분합니다. Cron 콜백은 예상 밖의 reject를 직접 처리하고, 신규 배치 로그는 오류 코드와 처리 건수로 제한합니다.
- T03은 애플리케이션 로그의 트리거 메시지에 의존하던 단언을 TypeORM이 받은 MySQL 오류의 대상 INSERT, `ER_SIGNAL_EXCEPTION`, SQLSTATE `45000`, 테스트 트리거 메시지 검증으로 교체했습니다. 두 테이블의 기존 행과 PK를 비교하는 단언은 유지했습니다. 락 단위 테스트는 신규 스키마 조회를 포함한 전체 SQL 횟수와 기존 락 명령 횟수를 각각 확인합니다.
- 동일 MySQL 8.4.10 인스턴스에서 동일 스키마의 두 번째 요청은 Core 호출 전에 건너뛰었고, 다른 스키마의 요청은 첫 요청이 락을 보유하는 동안 커밋했습니다. 락 획득과 해제 키가 같고 64바이트 이하임을 확인했습니다.
- B의 실제 `COMMIT` 성공 직후 호출자에게 오류를 주입했을 때 B의 새 스냅샷이 남았습니다. B의 `COMMIT` 전송 직전에 오류를 주입했을 때 기존 스냅샷이 유지됐습니다. 두 경우 모두 A 성공 1건, B 커밋 불확실 1건, 확인된 실패 0건, C 미처리 1건과 `FAILED / PROJECT_COMMIT_UNKNOWN`을 반환했습니다.
- 활성 트랜잭션에서 차트가 바뀐 사실을 같은 세션으로 확인한 뒤 롤백 호출을 실패시켰습니다. 기존 차트와 히트맵, 후속 프로젝트의 기존 행이 보존됐습니다. 풀 반환과 명시적 락 해제는 호출되지 않았고, 풀은 새 연결을 제공했으며 독립 세션에서 락을 다시 획득했습니다.
- `REPEATABLE READ`에서는 SELECT 사이에 독립 세션이 변경을 커밋해도 첫 실행은 변경 전 차트와 히트맵을 저장했고 다음 실행에서 변경을 반영했습니다. 같은 테스트에서 격리 수준만 `READ COMMITTED`로 변경했을 때 차트는 변경 전 값이고 히트맵은 빈 배열이 되어 스냅샷 단언이 실패했습니다. 검증 후 `REPEATABLE READ`로 복원했습니다.
- 최종 실행에서 T01~T09가 모두 통과했습니다. GREEN의 22개 Jest 사례와 신규 26개를 포함해 MySQL 통합 16 PASS, 결과·오류 32 PASS를 확인했습니다. 공유 패키지 빌드 및 Task·Gateway의 TypeScript 검사도 통과했습니다. 최종 실행과 격리 수준 대조 실행에서 각 Compose 프로젝트의 테스트 컨테이너와 네트워크가 제거됐습니다.
