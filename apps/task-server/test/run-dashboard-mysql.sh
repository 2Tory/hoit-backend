#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
run_id="$(openssl rand -hex 8)"
[[ "$run_id" =~ ^[a-f0-9]{16}$ ]]
export TEST_MYSQL_DATABASE="hoit_dashboard_test_${run_id}"
export TEST_MYSQL_PASSWORD="$(openssl rand -hex 24)"
export TEST_MYSQL_ROOT_PASSWORD="$(openssl rand -hex 24)"
export TEST_MYSQL_SERVER_ID="$((0x${run_id:0:7} + 1))"
export TZ=Asia/Seoul
project="hoit-dashboard-test-${run_id}"
compose=(docker compose --project-name "$project" --env-file /dev/null -f test/docker-compose.mysql.yml)
cleanup() {
  "${compose[@]}" down --volumes
  local containers networks
  containers="$(docker ps -aq --filter "label=com.docker.compose.project=$project")"
  networks="$(docker network ls -q --filter "label=com.docker.compose.project=$project")"
  if [[ -n "$containers" || -n "$networks" ]]; then
    echo "Test containers or networks remain for $project" >&2
    exit 1
  fi
  echo "Removed test containers and networks for $project"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

"${compose[@]}" up -d --wait --wait-timeout 120
"${compose[@]}" exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql --protocol=socket -u root' <<SQL
CREATE DATABASE \`${TEST_MYSQL_DATABASE}_peer\`;
GRANT ALL ON \`${TEST_MYSQL_DATABASE}_peer\`.* TO 'dashboard_test'@'%';
SQL
endpoint="$("${compose[@]}" port mysql 3306)"
if [[ "$endpoint" != 127.0.0.1:* ]]; then
  echo "Expected a loopback MySQL endpoint" >&2
  exit 1
fi
export TEST_MYSQL_PORT="${endpoint##*:}"
corepack pnpm exec jest --config test/jest.dashboard-integration.json --runInBand "$@"
