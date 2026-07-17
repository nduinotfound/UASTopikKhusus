export default () => ({
  port: parseInt(process.env.PORT || '4001', 10),
  jwt: {
    secret: process.env.JWT_SECRET || 'smartlearn-jwt-secret',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'smartlearn-jwt-refresh-secret',
    expiration: process.env.JWT_EXPIRATION || '15m',
    refreshExpiration: process.env.JWT_REFRESH_EXPIRATION || '7d',
  },
  database: {
    url: process.env.DATABASE_URL || 'postgresql://smartlearn:smartlearn_pass@localhost:5432/smartlearn_auth',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || '',
    ttl: parseInt(process.env.REDIS_TTL || '3600', 10),
  },
  rabbitmq: {
    url: process.env.RABBITMQ_URL || 'amqp://smartlearn:smartlearn_pass@localhost:5672',
  },
});
