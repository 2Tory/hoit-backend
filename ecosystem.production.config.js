module.exports = {
  apps: [
    // Core Server
    {
      name: 'hoit-core-production',
      script: 'dist/main.js',
      cwd: './apps/core-server',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      output: '~/.pm2/logs/hoit-core-production-out.log',
      error: '~/.pm2/logs/hoit-core-production-error.log',
      env: {
        NODE_ENV: 'production',
      },
    },
    // Gateway Server
    {
      name: 'hoit-gateway-production',
      script: 'dist/main.js',
      cwd: './apps/gateway-server',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      output: '~/.pm2/logs/hoit-gateway-production-out.log',
      error: '~/.pm2/logs/hoit-gateway-production-error.log',
      env: {
        NODE_ENV: 'production',
      },
    },
    // Task Server
    {
      name: 'hoit-task-production',
      script: 'dist/main.js',
      cwd: './apps/task-server',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      output: '~/.pm2/logs/hoit-task-production-out.log',
      error: '~/.pm2/logs/hoit-task-production-error.log',
      env: {
        NODE_ENV: 'production',
      },
    },
    // Log Server
    {
      name: 'hoit-log-production',
      script: 'dist/main.js',
      cwd: './apps/log-server',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      output: '~/.pm2/logs/hoit-log-production-out.log',
      error: '~/.pm2/logs/hoit-log-production-error.log',
      env: {
        NODE_ENV: 'production',
      },
    },
    // Push Server
    {
      name: 'hoit-push-production',
      script: 'dist/main.js',
      cwd: './apps/push-server',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      output: '~/.pm2/logs/hoit-push-production-out.log',
      error: '~/.pm2/logs/hoit-push-production-error.log',
      env: {
        NODE_ENV: 'production',
      },
    },
    // Chat Server
    {
      name: 'hoit-chat-production',
      script: 'dist/main.js',
      cwd: './apps/chat-server',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      output: '~/.pm2/logs/hoit-chat-production-out.log',
      error: '~/.pm2/logs/hoit-chat-production-error.log',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
