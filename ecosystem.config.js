module.exports = {
  apps: [
    // Core Server
    {
      name: 'hoit-core-development',
      script: 'apps/core-server/dist/main.js',
      instances: 1,
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: 'development',
      },
    },
    {
      name: 'hoit-core-staging',
      script: 'apps/core-server/dist/main.js',
      instances: 1,
      autorestart: true,
      wait_ready: true,
      listen_timeout: 5000,
      kill_timeout: 5000,
      watch: false,
      merge_logs: true,
      error_file: '~/.pm2/logs/hoit-core-staging-error.log',
      out_file: '~/.pm2/logs/hoit-core-staging-out.log',
      env: {
        NODE_ENV: 'staging',
      },
    },
    {
      name: 'hoit-core-production',
      script: 'apps/core-server/dist/main.js',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
      },
    },

    // Gateway Server
    {
      name: 'hoit-gateway-development',
      script: 'apps/gateway-server/dist/main.js',
      instances: 1,
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: 'development',
      },
    },
    {
      name: 'hoit-gateway-staging',
      script: 'apps/gateway-server/dist/main.js',
      instances: 1,
      autorestart: true,
      wait_ready: true,
      listen_timeout: 5000,
      kill_timeout: 5000,
      watch: false,
      merge_logs: true,
      error_file: '~/.pm2/logs/hoit-gateway-staging-error.log',
      out_file: '~/.pm2/logs/hoit-gateway-staging-out.log',
      env: {
        NODE_ENV: 'staging',
      },
    },
    {
      name: 'hoit-gateway-production',
      script: 'apps/gateway-server/dist/main.js',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
      },
    },

    // Task Server
    {
      name: 'hoit-task-development',
      script: 'apps/task-server/dist/main.js',
      instances: 1,
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: 'development',
      },
    },
    {
      name: 'hoit-task-staging',
      script: 'apps/task-server/dist/main.js',
      instances: 1,
      autorestart: true,
      wait_ready: true,
      listen_timeout: 5000,
      kill_timeout: 5000,
      watch: false,
      merge_logs: true,
      error_file: '~/.pm2/logs/hoit-task-staging-error.log',
      out_file: '~/.pm2/logs/hoit-task-staging-out.log',
      env: {
        NODE_ENV: 'staging',
      },
    },
    {
      name: 'hoit-task-production',
      script: 'apps/task-server/dist/main.js',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
      },
    },

    // Log Server
    {
      name: 'hoit-log-development',
      script: 'apps/log-server/dist/main.js',
      instances: 1,
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: 'development',
      },
    },
    {
      name: 'hoit-log-staging',
      script: 'apps/log-server/dist/main.js',
      instances: 1,
      autorestart: true,
      wait_ready: true,
      listen_timeout: 5000,
      kill_timeout: 5000,
      watch: false,
      merge_logs: true,
      error_file: '~/.pm2/logs/hoit-log-staging-error.log',
      out_file: '~/.pm2/logs/hoit-log-staging-out.log',
      env: {
        NODE_ENV: 'staging',
      },
    },
    {
      name: 'hoit-log-production',
      script: 'apps/log-server/dist/main.js',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
      },
    },

    // Push Server
    {
      name: 'hoit-push-development',
      script: 'apps/push-server/dist/main.js',
      instances: 1,
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: 'development',
      },
    },
    {
      name: 'hoit-push-staging',
      script: 'apps/push-server/dist/main.js',
      instances: 1,
      autorestart: true,
      wait_ready: true,
      listen_timeout: 5000,
      kill_timeout: 5000,
      watch: false,
      merge_logs: true,
      error_file: '~/.pm2/logs/hoit-push-staging-error.log',
      out_file: '~/.pm2/logs/hoit-push-staging-out.log',
      env: {
        NODE_ENV: 'staging',
      },
    },
    {
      name: 'hoit-push-production',
      script: 'apps/push-server/dist/main.js',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
      },
    },

    // Chat Server
    {
      name: 'hoit-chat-development',
      script: 'apps/chat-server/dist/main.js',
      instances: 1,
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: 'development',
      },
    },
    {
      name: 'hoit-chat-staging',
      script: 'apps/chat-server/dist/main.js',
      instances: 1,
      autorestart: true,
      wait_ready: true,
      listen_timeout: 5000,
      kill_timeout: 5000,
      watch: false,
      merge_logs: true,
      error_file: '~/.pm2/logs/hoit-chat-staging-error.log',
      out_file: '~/.pm2/logs/hoit-chat-staging-out.log',
      env: {
        NODE_ENV: 'staging',
      },
    },
    {
      name: 'hoit-chat-production',
      script: 'apps/chat-server/dist/main.js',
      instances: 1, // 웹소켓 서버는 상태를 유지해야 하므로 단일 인스턴스 권장
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
