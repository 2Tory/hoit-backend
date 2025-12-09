# Hoit Backend Mono!

## Description

Hoit Project Backend Repository

## using

```
nest : v10
node : v18 이상
repo : turborepo
package manager : pnpm@8.9.0
```

## Running the app

```bash
1. docker-compose up -d(or docker compose up -d)
2. DB에서 push, log, task 디비 생성
3. pnpm install
4. pnpm dev
```

## Root Dir

```
.github : github와 관련된 폴더
apps : 프로젝트 경로
packages : 공용 컴포넌트 경로
script : sh 파일 모음(deploy script, turnel connect script)
```

## Project Dir

```
src : 모든 코드 파일
.env.* : 환경 변수 파일
src/main.ts : nestjs 실행 파일
```
