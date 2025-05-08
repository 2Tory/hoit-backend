FROM ubuntu:22.04

RUN apt-get update && apt-get install -y \
  curl \
  git \
  bash \
  ca-certificates \
  build-essential

ENV NVM_DIR=/root/.nvm
ENV NODE_VERSION=18

RUN curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash && \
    . "$NVM_DIR/nvm.sh" && \
    nvm install $NODE_VERSION && \
    nvm use $NODE_VERSION && \
    nvm alias default $NODE_VERSION && \
    . "$NVM_DIR/nvm.sh" && \
    npm install -g pnpm@8.9.0 && \
    pnpm add -g pm2

SHELL ["/bin/bash", "-c"]

WORKDIR /app
COPY . .

RUN . "$NVM_DIR/nvm.sh" && pnpm install && pnpm turbo run build --filter=gateway-server

WORKDIR /app/apps/gateway-server

CMD ["/bin/bash", "-c", ". $NVM_DIR/nvm.sh && pm2-runtime dist/main.js"]
