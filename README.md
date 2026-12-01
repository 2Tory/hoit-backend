# HOIT Backend (main)

HOIT 팀 사이드 프로젝트의 이전 브랜치입니다. 프로젝트 소개 및 최근 개인 기여 내역은 [develop 브랜치](https://github.com/2Tory/hoit-backend/tree/develop)를 참고하세요.

## 로컬 개발 환경

Node.js 18 이상(기존 프로젝트 기준), pnpm 8.9.0, Docker Compose가 필요합니다. 최신 지원 런타임으로의 업그레이드는 별도 검토가 필요합니다.

1. 루트의 `.env.example`을 `.env`로 복사하고 로컬 MySQL 계정과 비밀번호를 입력합니다.
2. 각 앱의 예시 파일을 복사합니다.

```bash
cp .env.example .env
for app in core gateway log push task; do
  cp "apps/${app}-server/.env.example" "apps/${app}-server/.env.development"
done
```

3. 각 앱의 DB 접속 정보와 내부 인증 키, 해시 키 및 JWT 시크릿을 새 로컬 값으로 설정합니다. DB 계정은 Docker Compose 설정과 일치시킵니다. Core와 Task 등 내부 호출에 사용하는 키 및 Gateway/Chat의 JWT 검증 값은 해당 로컬 환경에서 일치하도록 구성합니다.
4. `docker compose up -d` 실행 후 MySQL에 필요한 스키마(core, hoit, task, log, push)를 생성하고 앱의 DB 계정에 필요한 권한을 부여합니다. 검색 기능에는 별도의 Elasticsearch 설정이 필요할 수 있습니다.
5. 의존성을 설치하고 개발 서버를 실행합니다.

```bash
pnpm install
pnpm dev
```

`pnpm dev`는 기존 스크립트에 따라 관련 포트를 정리합니다. 다른 프로젝트가 해당 포트를 사용 중인지 먼저 확인하세요. 로컬 실행 절차는 기존 설정을 바탕으로 정리했으며 전체 서비스의 빌드 및 실행은 재검증하지 않았습니다.

[보안 안내](SECURITY.md)
