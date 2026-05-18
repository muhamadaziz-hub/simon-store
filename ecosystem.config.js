module.exports = {
  apps: [
    {
      name: 'kamilov-osnavnoy',
      script: 'server.js',
      watch: false,
      instances: 1,
      autorestart: true,
      max_memory_restart: '300M'
    }
  ]
};
