#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
run_id="$(openssl rand -hex 8)"
export TEST_MYSQL_DATABASE="hoit_dashboard_test_${run_id}"
export TEST_MYSQL_PASSWORD="$(openssl rand -hex 24)"
export TEST_MYSQL_SERVER_ID="$((0x${run_id:0:7} + 1))"
export TZ=Asia/Seoul
compose=(docker compose --project-name "hoit-dashboard-test-${run_id}" --env-file /dev/null -f test/docker-compose.mysql.yml)
trap '"${compose[@]}" down --volumes' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

"${compose[@]}" up -d --wait --wait-timeout 120
endpoint="$("${compose[@]}" port mysql 3306)"
if [[ "$endpoint" != 127.0.0.1:* ]]; then
  echo "Expected a loopback MySQL endpoint" >&2
  exit 1
fi
export TEST_MYSQL_PORT="${endpoint##*:}"
corepack pnpm exec jest --config test/jest.dashboard-integration.json --runInBand "$@"
