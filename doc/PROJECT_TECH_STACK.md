# HOIT Backend 기술 스택 및 프로젝트 구조

## 📚 기술 스택

### 코어 프레임워크
- **NestJS v10** - 백엔드 프레임워크
- **Node.js v18+** - 런타임 환경
- **TypeScript v4.9** - 프로그래밍 언어

### 패키지 관리 및 빌드 도구
- **pnpm v8.9.0** - 패키지 매니저
- **Turbo Repo** - 모노레포 관리 도구
- **SWC** - TypeScript/JavaScript 컴파일러

### 데이터베이스 및 ORM
- **TypeORM v0.3.17** - ORM 프레임워크
- **MySQL (mysql2)** - 주 데이터베이스
- **typeorm-transactional** - 트랜잭션 관리

### 캐싱 및 큐 관리
- **Redis (ioredis)** - 캐싱 및 세션 관리
- **Bull** - 작업 큐 관리
- **@nestjs/bull** - NestJS Bull 통합

### 인증 및 보안
- **Passport.js** - 인증 미들웨어
- **passport-jwt** - JWT 인증 전략
- **@nestjs/jwt** - JWT 토큰 관리
- **crypto-js** - 암호화 라이브러리
- **helmet** - 보안 헤더 설정
- **csurf** - CSRF 보호

### API 문서화
- **@nestjs/swagger** - API 문서 자동 생성
- **swagger-ui-express** - Swagger UI

### 유틸리티 라이브러리
- **dayjs** - 날짜/시간 처리
- **axios** - HTTP 클라이언트
- **nodemailer** - 이메일 발송
- **class-validator** - 유효성 검사
- **class-transformer** - 객체 변환
- **uuid** - UUID 생성
- **lodash** - 유틸리티 함수

### 개발 도구
- **ts-node-dev** - 개발 서버 hot reload
- **ESLint** - 코드 품질 관리
- **Prettier** - 코드 포맷팅
- **Jest** - 테스트 프레임워크
- **cross-env** - 환경 변수 설정

### 마이크로서비스
- **@nestjs/microservices** - 마이크로서비스 통신
- **@nestjs/event-emitter** - 이벤트 기반 통신

### 추가 패키지
- **nestjs-cls** - Context Local Storage
- **@nestjs/config** - 환경 설정 관리
- **dotenv** - 환경 변수 로드

## 📁 폴더 구조

### 루트 디렉토리 구조
```
hoit-backend/
├── .github/             # GitHub 설정 및 워크플로우
├── .vscode/            # VS Code 설정
├── apps/               # 마이크로서비스 애플리케이션들
├── doc/                # 프로젝트 문서
├── packages/           # 공유 패키지
├── script/             # 배포 및 유틸리티 스크립트
├── node_modules/       # 의존성 패키지
├── .eslintrc.js        # ESLint 설정
├── .prettierrc         # Prettier 설정
├── .swcrc              # SWC 컴파일러 설정
├── docker-compose.yml  # Docker 설정
├── Dockerfile          # Docker 이미지 설정
├── ecosystem.*.config.js # PM2 설정 파일들
├── package.json        # 루트 패키지 설정
├── pnpm-lock.yaml      # pnpm 락 파일
├── pnpm-workspace.yaml # pnpm 워크스페이스 설정
├── turbo.json          # Turbo Repo 설정
└── README.md           # 프로젝트 설명
```

### Apps 디렉토리 (마이크로서비스)
```
apps/
├── core-server/        # 핵심 비즈니스 로직 서버
├── chat-server/        # 채팅 서비스
├── gateway-server/     # API 게이트웨이
├── log-server/         # 로깅 서비스
├── push-server/        # 푸시 알림 서비스
└── task-server/        # 작업 스케줄링 서비스
```

### Core-Server 구조 (대표적인 서비스 구조)
```
apps/core-server/
├── src/
│   ├── database/       # 데이터베이스 설정 및 마이그레이션
│   ├── modules/        # 도메인별 모듈
│   │   ├── chat/       # 채팅 모듈
│   │   ├── engineer/   # 엔지니어 관리 모듈
│   │   ├── interaction/# 상호작용 모듈
│   │   ├── mail/       # 메일 발송 모듈
│   │   ├── portfolio/  # 포트폴리오 모듈
│   │   ├── profile/    # 프로필 모듈
│   │   ├── project/    # 프로젝트 모듈
│   │   ├── stack/      # 기술 스택 모듈
│   │   ├── system/     # 시스템 관리 모듈
│   │   ├── user/       # 사용자 인증/관리 모듈
│   │   └── core.module.ts
│   ├── app.module.ts   # 애플리케이션 루트 모듈
│   └── main.ts         # 애플리케이션 진입점
├── test/               # 테스트 파일
├── dist/               # 빌드 결과물
├── .env.*              # 환경별 설정 파일
├── package.json        # 패키지 설정
├── nest-cli.json       # NestJS CLI 설정
└── tsconfig.json       # TypeScript 설정
```

### Packages 디렉토리 (공유 패키지)
```
packages/
├── common-nestjs/      # NestJS 공통 유틸리티
│   ├── libs/           # 공통 라이브러리
│   ├── dist/           # 빌드 결과물
│   └── index.ts        # 패키지 진입점
├── eslint-config/      # 공통 ESLint 설정
└── tsconfig/           # 공통 TypeScript 설정
```

### 모듈 구조 패턴 (예: user 모듈)
```
modules/user/
├── dto/                # Data Transfer Objects
├── entities/           # 데이터베이스 엔티티
├── controllers/        # HTTP 컨트롤러
├── services/           # 비즈니스 로직
├── repositories/       # 데이터 접근 계층
├── interfaces/         # 타입 정의
├── guards/             # 인증/인가 가드
├── decorators/         # 커스텀 데코레이터
└── user.module.ts      # 모듈 정의
```

## 🔧 환경 설정

### 환경 변수 파일
- `.env.development` - 개발 환경
- `.env.staging` - 스테이징 환경
- `.env.production` - 프로덕션 환경
- `.env.local` - 로컬 개발 환경

### PM2 설정 파일
- `ecosystem.config.js` - 기본 PM2 설정
- `ecosystem.staging.config.js` - 스테이징 환경 PM2 설정
- `ecosystem.production.config.js` - 프로덕션 환경 PM2 설정

## 🚀 주요 스크립트

### 개발
- `pnpm install` - 의존성 설치
- `pnpm dev` - 모든 서비스 개발 모드 실행
- `pnpm clear:port` - 포트 정리 (8000, 8180, 8280, 8380, 8480, 8580, 8680)

### 빌드
- `pnpm build` - 프로덕션 빌드
- `pnpm build:stg` - 스테이징 빌드
- `pnpm build:prod` - 프로덕션 빌드
- `pnpm build:package` - 패키지 빌드

### 실행
- `pnpm start:stg` - 스테이징 환경 실행
- `pnpm start:prod` - 프로덕션 환경 실행

### 코드 품질
- `pnpm lint` - ESLint 실행
- `pnpm format` - Prettier 코드 포맷팅

### 데이터베이스 마이그레이션 (core-server)
- `npm run migration:create` - 새 마이그레이션 생성
- `npm run migration:generate` - 엔티티 변경사항으로 마이그레이션 자동 생성
- `npm run migration:run` - 마이그레이션 실행
- `npm run migration:revert` - 마이그레이션 되돌리기

### 테스트
- `npm test` - 단위 테스트
- `npm run test:watch` - 테스트 watch 모드
- `npm run test:cov` - 테스트 커버리지
- `npm run test:e2e` - E2E 테스트