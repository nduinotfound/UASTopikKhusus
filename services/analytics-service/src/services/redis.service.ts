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

  // Dashboard cache
  async cacheDashboard(data: any, ttl = 300): Promise<void> {
    await this.client.setex('analytics:dashboard', ttl, JSON.stringify(data));
  }

  async getCachedDashboard(): Promise<any | null> {
    const data = await this.client.get('analytics:dashboard');
    return data ? JSON.parse(data) : null;
  }

  async invalidateDashboard(): Promise<void> {
    await this.client.del('analytics:dashboard');
  }

  // Course analytics cache
  async cacheCourseAnalytics(courseId: string, data: any, ttl = 600): Promise<void> {
    const key = `analytics:course:${courseId}`;
    await this.client.setex(key, ttl, JSON.stringify(data));
  }

  async getCachedCourseAnalytics(courseId: string): Promise<any | null> {
    const data = await this.client.get(`analytics:course:${courseId}`);
    return data ? JSON.parse(data) : null;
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
