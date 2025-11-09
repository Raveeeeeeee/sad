module.exports = {
  apps: [{
    name: 'netflix-validator',
    script: 'python',
    args: 'main.py',
    cwd: '.',
    interpreter: 'none',
    autorestart: true,
    watch: false,
    max_restarts: 10,
    min_uptime: '10s',
    max_memory_restart: '1G',
    restart_delay: 5000,
    exp_backoff_restart_delay: 100,
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    kill_timeout: 5000,
    wait_ready: false,
    listen_timeout: 3000,
    env: {
      NODE_ENV: 'production',
      PYTHONUNBUFFERED: '1'
    }
  }]
};
