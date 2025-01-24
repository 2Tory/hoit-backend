module.exports = {
  apps: [
    {
      /* 개발 환경용 서버 */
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
      /* 테스트 환경용 서버 */
      name: 'hoit-core-staging',
      script: 'apps/core-server/dist/main.js',
      instances: 1,
      autorestart: true,
      wait_ready: true,
      listen_timeout: 5000,
      kill_timeout: 5000,
      watch: false,
      merge_logs: true,
      output: '~/.pm2/logs/out.log',
      output: '~/.pm2/logs/error.log',
      env: {
        NODE_ENV: 'staging',
      },
    },
    {
      /* 배포 환경용 서버 */
      name: 'hoit-core-production',
      script: 'apps/core-server/dist/main.js',
      instances: 1,
      autorestart: false,
      watch: false,
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
