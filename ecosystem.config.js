module.exports = {
  apps: [{
    name: 'odgj-coffee',
    script: './server.js',
    instances: 'max', // Cluster mode: gunakan semua CPU cores
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    // Restart policy
    max_restarts: 10,
    min_uptime: '10s',
    max_memory_restart: '500M',
    
    // Logging
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    
    // Advanced features
    watch: false, // Set true untuk development
    ignore_watch: ['node_modules', 'logs', 'backups', '.git'],
    
    // Auto restart at specific time (optional)
    cron_restart: '0 4 * * *', // Restart setiap jam 4 pagi
    
    // Environment-specific instances
    instance_var: 'INSTANCE_ID'
  }]
};
