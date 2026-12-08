# Task 통계 배치 테스트

저장소 루트에서 실행합니다. MySQL 통합 테스트는 Docker Desktop 또는 동일한 Docker Compose 환경이 필요합니다.

```bash
corepack pnpm --version
CI=true corepack pnpm install --frozen-lockfile --reporter=append-only
corepack pnpm --filter common-nestjs build
corepack pnpm --filter hoit-task-server exec jest --config test/jest.dashboard-result.json --runInBand
bash apps/task-server/test/run-dashboard-mysql.sh
```

실행마다 별도의 Compose 프로젝트, tmpfs MySQL 데이터 디렉터리, 임의의 루프백 포트, 테스트 전용 DB 및 자격증명을 사용합니다. DataSource는 테스트 전용 설정으로 연결한 뒤 서버 ID, DB 이름, MySQL 버전을 확인하고 빈 스키마에만 테이블을 생성합니다. 실행 스크립트는 종료 시 해당 Compose 프로젝트를 정리합니다. 실제 Nest 서버, Core, Redis, Bull은 구동하지 않습니다.

## 실행 결과 계약

테스트 전용 `DashboardBatchResult`는 서비스의 현재 `Promise<void>` 시그니처와 독립적입니다. 실제 반환값은 `unknown`으로 받아 런타임에서 단언합니다. 구현 단계에서는 실제 DTO를 추가하고, 배치가 DataSource를 주입받도록 변경할 때 테스트 팩토리도 동일한 의존성을 전달해야 합니다.

| 상태 | 의미 |
|---|---|
| `SUCCESS` | 전부 성공하거나 대상 프로젝트 없음 |
| `PARTIAL_FAILURE` | 일부 프로젝트 실패, 나머지 성공 |
| `FAILED` | 전부 실패하거나 배치 자체 오류 |
| `SKIPPED` | 다른 실행이 락을 보유 |

`date`는 서울 기준 집계 날짜 문자열입니다. `totalProjects`, `successfulProjects`, `failedProjects`, `failedProjectUids`를 함께 반환합니다. 대상 목록을 얻기 전에 건너뛰거나 실패하면 집계 수는 0, 실패 프로젝트 목록은 빈 배열입니다. 수동 HTTP 요청은 Task 결과를 공통 응답의 `data`에 담습니다. DB 오류 메시지, 원본 SQL과 스택은 응답 데이터에 포함하지 않습니다.

T03의 MySQL 트리거는 지정된 fixture 제목의 INSERT만 거부합니다. T04는 두 세션의 첫 차트 INSERT 직전에 Promise Gate를 걸고 장벽과 종료를 관찰합니다. T09는 첫 실행의 풀 크기를 1로 제한하여 배치 종료 전후 `CONNECTION_ID()`가 동일한지 확인합니다. 그 연결을 유지한 채 다른 세션에서 다음 배치를 실행합니다. 외부 어댑터 형식과 실행 상태는 테스트의 단언을 변경하지 않고 구현으로 충족해야 합니다.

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
