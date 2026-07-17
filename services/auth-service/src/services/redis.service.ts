import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly client: Redis;
  private readonly logger = new Logger(RedisService.name);

  constructor(private readonly configService: ConfigService) {
    this.client = new Redis({
      host: this.configService.get<string>('REDIS_HOST', 'localhost'),
      port: this.configService.get<number>('REDIS_PORT', 6379),
      password: this.configService.get<string>('REDIS_PASSWORD') || undefined,
    });

    this.client.on('connect', () => this.logger.log('Redis connected'));
    this.client.on('error', (err) => this.logger.error('Redis error', err));
  }

  async onModuleDestroy() {
    await this.client.quit();
  }

  // --- Session Storage ---
  async setSession(userId: string, sessionData: object, ttl = 86400): Promise<void> {
    const key = `session:${userId}`;
    await this.client.setex(key, ttl, JSON.stringify(sessionData));
  }

  async getSession(userId: string): Promise<object | null> {
    const key = `session:${userId}`;
    const data = await this.client.get(key);
    return data ? JSON.parse(data) : null;
  }

  async deleteSession(userId: string): Promise<void> {
    await this.client.del(`session:${userId}`);
  }

  // --- Login Cache ---
  async cacheLogin(email: string, userData: object, ttl = 3600): Promise<void> {
    const key = `login:${email}`;
    await this.client.setex(key, ttl, JSON.stringify(userData));
  }

  async getCachedLogin(email: string): Promise<object | null> {
    const data = await this.client.get(`login:${email}`);
    return data ? JSON.parse(data) : null;
  }

  async invalidateLoginCache(email: string): Promise<void> {
    await this.client.del(`login:${email}`);
  }

  // --- OTP Verification ---
  async setOtp(email: string, otp: string, ttl = 300): Promise<void> {
    const key = `otp:${email}`;
    await this.client.setex(key, ttl, otp);
  }

  async getOtp(email: string): Promise<string | null> {
    return this.client.get(`otp:${email}`);
  }

  async deleteOtp(email: string): Promise<void> {
    await this.client.del(`otp:${email}`);
  }

  // --- Rate Limiting ---
  async checkRateLimit(identifier: string, limit: number, windowSec: number): Promise<boolean> {
    const key = `ratelimit:${identifier}`;
    const current = await this.client.incr(key);
    if (current === 1) {
      await this.client.expire(key, windowSec);
    }
    return current <= limit;
  }

  // --- Generic Cache ---
  async set(key: string, value: any, ttl?: number): Promise<void> {
    if (ttl) {
      await this.client.setex(key, ttl, JSON.stringify(value));
    } else {
      await this.client.set(key, JSON.stringify(value));
    }
  }

  async get<T = any>(key: string): Promise<T | null> {
    const data = await this.client.get(key);
    return data ? JSON.parse(data) : null;
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }
}
