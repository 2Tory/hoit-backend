# nginx ssl 재발급

## 개요

- 도메인별로 각각 다른 SSL 인증서를 사용하도록 Nginx 설정을 분리
- 포트포워딩 제약으로 HTTP-01(80포트) 방식 대신 **DNS-01 + 가비아 DNS** 방식 사용
- 대상 도메인
  - `app.mars-crew.shop`
  - `web.mars-crew.shop`
  - `api.mars-crew.shop`
  - `file.mars-crew.shop` (기존 인증서 유지)

---

## 1. ACME 웹루트 설정 (HTTP용)

`nginx.conf` (HTTP 80 포트 서버들)에서 ACME 챌린지 경로 설정:

```nginx
# app.mars-crew.shop (80)
server {
  listen 80;
  server_name app.mars-crew.shop;

  location ^~ /.well-known/acme-challenge/ {
      alias /var/www/letsencrypt/;
  }

  location / {
    return 301 https://app.mars-crew.shop:26443$request_uri;
    expires epoch;
  }
}

# web.mars-crew.shop (80)
server {
  listen 80;
  server_name web.mars-crew.shop;

  location ^~ /.well-known/acme-challenge/ {
      alias /var/www/letsencrypt/;
  }

  location / {
    return 301 https://web.mars-crew.shop:26443$request_uri;
    expires epoch;
  }
}

# api.mars-crew.shop (80)
server {
  listen 80;
  server_name api.mars-crew.shop;

  location ^~ /.well-known/acme-challenge/ {
      alias /var/www/letsencrypt/;
  }

  location / {
    return 301 https://api.mars-crew.shop:26443$request_uri;
    expires epoch;
  }
}

# file.mars-crew.shop (80)
server {
  listen 80;
  server_name file.mars-crew.shop;

  location ^~ /.well-known/acme-challenge/ {
      alias /var/www/letsencrypt/;
  }

  location /minio/ui {
    return 301 https://file.mars-crew.shop:26901$request_uri;
  }

  location / {
    return 301 https://file.mars-crew.shop:26900$request_uri;
  }
}
```

> 주의: `alias /var/www/letsencrypt/;` 처럼 **마지막 `/` 포함**해야
> `/.well-known/acme-challenge/<token>` → `/var/www/letsencrypt/<token>` 으로 정확히 매핑됨.

테스트:

```bash
sudo mkdir -p /var/www/letsencrypt
echo "OK-APP-ACME" | sudo tee /var/www/letsencrypt/test-app-challenge
curl -v http://app.mars-crew.shop:26080/.well-known/acme-challenge/test-app-challenge
```

(현재 인프라에서는 외부에서 `:26080` 으로만 접근 가능)

---

## 2. 포트포워딩 제약으로 인한 DNS-01 선택

- Lets Encrypt HTTP-01 챌린지는 **무조건 80포트**(`http://도메인/.well-known/...`)를 사용
- 현재 인프라에서는 외부에서 `:80` 이 아닌 `:26080` 으로만 접근 가능
- 포트포워딩(외부 80 → 내부 80/26080)을 변경할 수 없으므로 HTTP-01 방식 사용 불가
- 해결책: **DNS-01 + 가비아 DNS에 TXT 레코드 수동 추가** 방식 사용

---

## 3. 가비아 DNS에서 DNS-01 수동 발급 절차

### 3.1 공통 certbot 명령

각 도메인에 대해 다음과 같이 실행:

```bash
# app
sudo certbot certonly --manual --preferred-challenges dns -d app.mars-crew.shop

# web
sudo certbot certonly --manual --preferred-challenges dns -d web.mars-crew.shop

# api
sudo certbot certonly --manual --preferred-challenges dns -d api.mars-crew.shop
```

명령 실행 시, 예시와 비슷한 메시지가 출력됨:

```text
Please deploy a DNS TXT record under the name
_acme-challenge.app.mars-crew.shop with the following value:

    <LONG_RANDOM_VALUE>

Before continuing, verify the TXT record has been deployed.
```

### 3.2 가비아 DNS에 TXT 레코드 추가

가비아 DNS 관리 화면에서 도메인 `mars-crew.shop`의 레코드 설정에 다음과 같이 추가:

- 타입: **TXT**
- 이름/호스트 (가비아 UI 기준):
  - `app.mars-crew.shop` → `_acme-challenge.app`
  - `web.mars-crew.shop` → `_acme-challenge.web`
  - `api.mars-crew.shop` → `_acme-challenge.api`
- 값: certbot 이 출력한 `<LONG_RANDOM_VALUE>` 그대로 입력

> 가비아가 전체 도메인 이름 입력을 요구하는 경우: `_acme-challenge.app.mars-crew.shop` 와 같이 전체를 입력.

### 3.3 DNS 전파 확인

TXT 레코드 추가 후, 수 분 기다린 뒤 서버에서:

```bash
dig TXT _acme-challenge.app.mars-crew.shop +short
dig TXT _acme-challenge.web.mars-crew.shop +short
dig TXT _acme-challenge.api.mars-crew.shop +short
```

각 도메인에 대해 certbot이 출력한 값이 보이면 OK.

### 3.4 certbot 계속 진행

certbot이 대기 중인 터미널로 돌아가 Enter 를 누르면 인증 진행.

성공 시 경로 예시:

- `/etc/letsencrypt/live/app.mars-crew.shop/fullchain.pem`
- `/etc/letsencrypt/live/app.mars-crew.shop/privkey.pem`
- `/etc/letsencrypt/live/web.mars-crew.shop/fullchain.pem`
- `/etc/letsencrypt/live/web.mars-crew.shop/privkey.pem`
- `/etc/letsencrypt/live/api.mars-crew.shop/fullchain.pem`
- `/etc/letsencrypt/live/api.mars-crew.shop/privkey.pem`

> 주의: manual DNS-01 방식은 **자동 갱신이 안 되므로**, 만료 전(90일 이내) 위 절차를 다시 수행해야 함.

---

## 4. 도메인별 Nginx SSL 설정 분리

인증서 발급 후 `nginx.conf` 의 SSL 서버 블록을 도메인별로 변경.

### 4.1 app.mars-crew.shop (APP SSL)

```nginx
server {
  listen 443 ssl;
  server_name app.mars-crew.shop;

  ssl_certificate /etc/letsencrypt/live/app.mars-crew.shop/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/app.mars-crew.shop/privkey.pem;

  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_ciphers HIGH:!aNULL:!MD5;
  ssl_prefer_server_ciphers on;

  add_header "Strict-Transport-Security" "max-age=15552000; preload";
  add_header "Cache-Control" "max-age=0, no-cache";
  add_header "Pragma" "no-cache";
  add_header "Expires" "-1";

  location / {
    root /usr/share/nginx/html/app;
    try_files $uri /index.html;
  }
}
```

### 4.2 web.mars-crew.shop (WEB SSL)

```nginx
server {
  listen 443 ssl;
  server_name web.mars-crew.shop;

  ssl_certificate /etc/letsencrypt/live/web.mars-crew.shop/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/web.mars-crew.shop/privkey.pem;

  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_ciphers HIGH:!aNULL:!MD5;
  ssl_prefer_server_ciphers on;

  add_header "Strict-Transport-Security" "max-age=15552000; preload";
  add_header "Cache-Control" "max-age=0, no-cache";
  add_header "Pragma" "no-cache";
  add_header "Expires" "-1";

  location / {
    root /usr/share/nginx/html/web;
    try_files $uri /index.html;
  }
}
```

### 4.3 api.mars-crew.shop (API SSL + Socket.IO)

```nginx
server {
  listen 443 ssl;
  server_name api.mars-crew.shop;

  ssl_certificate /etc/letsencrypt/live/api.mars-crew.shop/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/api.mars-crew.shop/privkey.pem;

  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_ciphers HIGH:!aNULL:!MD5;
  ssl_prefer_server_ciphers on;

  add_header "Strict-Transport-Security" "max-age=15552000; preload";
  add_header "Cache-Control" "max-age=0, no-cache";
  add_header "Pragma" "no-cache";
  add_header "Expires" "-1";

  location / {
    proxy_pass http://api-server;
    proxy_http_version 1.1;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }

  # Socket.IO WebSocket proxy
  location /socket.io/ {
    proxy_pass http://chat-server;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 600s;
    proxy_send_timeout 600s;
    proxy_buffering off;
  }

  location = /socket.io {
    proxy_pass http://chat-server/socket.io/;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 600s;
    proxy_send_timeout 600s;
    proxy_buffering off;
  }
}
```

### 4.4 file.mars-crew.shop (MinIO API/UI)

`file.mars-crew.shop` 용 인증서는 기존 `/etc/letsencrypt/live/file.mars-crew.shop/` 경로 유지:

```nginx
# MinIO API (9000 → 26900)
server {
  listen 9000 ssl;
  server_name file.mars-crew.shop:26900;

  ssl_certificate     /etc/letsencrypt/live/file.mars-crew.shop/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/file.mars-crew.shop/privkey.pem;
  ...
}

# MinIO UI (9001 → 26901)
server {
  listen 9001 ssl;
  server_name file.mars-crew.shop:26901;

  ssl_certificate     /etc/letsencrypt/live/file.mars-crew.shop/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/file.mars-crew.shop/privkey.pem;
  ...
}
```

> 필요 시 `server_name file.mars-crew.shop;` 처럼 포트 번호는 빼고 정리해도 무방.

---

## 5. 설정 적용 절차 요약

1. `nginx.conf` 편집 (ACME location 및 SSL 경로 수정)
2. 설정 테스트

   ```bash
   sudo nginx -t
   ```

3. Nginx 리로드

   ```bash
   sudo systemctl reload nginx
   ```

4. 각 도메인 HTTPS 접속 확인 (브라우저에서 인증서 정보 확인)

---

## 6. 갱신 전략 메모

- 현재는 `certbot --manual --preferred-challenges dns` 방식을 사용 중이라 **자동 갱신 안 됨**
- 만료 전에(약 60~80일 주기) 동일 절차 반복 필요
- 향후에 가능하다면:
  - 포트포워딩 조정하여 HTTP-01 + `certbot renew` 자동화
  - 또는 가비아 DNS API/스크립트를 이용한 half-자동화 고려
