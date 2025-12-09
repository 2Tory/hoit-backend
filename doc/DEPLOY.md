# Deploy Guide For Backend

해당 문서는 Hoit-Backend 배포에 대한 가이드 문서 입니다.

## 00. 들어가기 전
배포 방식 변경으로 인한 이전 캐시 삭제를 위해 반드시 아래 명령어를 실행해주세요.

```bash
sh ./script/init.sh
```

## 01. 배포 준비
배포 준비 단계는 작업자 Local PC에서 진행하는 내용 입니다.

1. 패키지 설치

    ```bash
    pnpm install    
    ```

2. 패키지 빌드

    ```bash
    pnpm build:package
    pnpm build:stg
    ```

3. 클라우드 서버로 코드 복사

    (1) 1개의 서버만 배포할 경우

    ```bash
    sh ./script/deploy.sh [server name]
    ```

    (2) 모든 서버를 배포할 경우

    ```bash
    sh ./script/deploy.sh all
    ```    

## 02. 배포
배포 단계는 클라우드 서버에서 진행하는 내용 입니다.

1. 패키지 설치

    ```bash
    cd hoit-backend
    pnpm install 
    ```

2. 어플리케이션 재가동

    (1) 1개의 서버만 배포할 경우

    ```bash
    pm2 reload [process id]
    ```

    (2) 모든 서버를 배포할 경우

    ```bash
    pm2 reload all
    ```        

## 03. 버그 해결 방법

(1) 포트 충돌 버그
```
65|hoit-task-staging     | [Nest] 2872709  - 07/20/2025, 2:28:40 PM   ERROR [Server] Error: bind EADDRINUSE 127.0.0.1:8280
65|hoit-task-staging     | [Nest] 2872709  - 07/20/2025, 2:28:40 PM   ERROR TASK SERVER START FAILED : {"errno":-98,"code":"EADDRINUSE","syscall":"bind","address":"127.0.0.1","port":8280}
```

위와 같은 포트 충돌이 발생한다면, 아래 절차대로 진행한다.

``` bash
# 문제가 되는 Process Pm2에서 삭제
pm2 delete [pm2 process id]

# 문제가 되는 포트 사용 중인 프로세스 조회
lsof -i :[port number]

# 해당 프로세스 제거
kill -15 [process id]

# 프로세스 재시작
pm2 start ecosystem.config.js --only [process name]
```