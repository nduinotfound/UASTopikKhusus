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

  // Cache payment verification
  async cachePaymentVerification(learnerId: string, courseId: string, ttl = 3600): Promise<void> {
    const key = `payment:verified:${learnerId}:${courseId}`;
    await this.client.setex(key, ttl, 'true');
  }

  async isPaymentVerified(learnerId: string, courseId: string): Promise<boolean> {
    const key = `payment:verified:${learnerId}:${courseId}`;
    const result = await this.client.get(key);
    return result === 'true';
  }

  // Generic cache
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
