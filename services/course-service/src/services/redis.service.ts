import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly client: Redis;
  private readonly logger = new Logger(RedisService.name);

  constructor(private readonly configService: ConfigService) {
    this.client = new Redis({
      host: this.configService.get('REDIS_HOST', 'localhost'),
      port: this.configService.get('REDIS_PORT', 6379),
    });
    this.client.on('connect', () => this.logger.log('Redis connected'));
    this.client.on('error', (err) => this.logger.error('Redis error', err));
  }

  async onModuleDestroy() {
    await this.client.quit();
  }

  // Course catalog cache
  async getCatalogCache(key: string): Promise<any | null> {
    const data = await this.client.get(`course:catalog:${key}`);
    return data ? JSON.parse(data) : null;
  }

  async setCatalogCache(key: string, data: any, ttl = 300): Promise<void> {
    await this.client.setex(`course:catalog:${key}`, ttl, JSON.stringify(data));
  }

  async invalidateCatalogCache(): Promise<void> {
    const keys = await this.client.keys('course:catalog:*');
    if (keys.length > 0) await this.client.del(...keys);
  }

  // Popular course cache
  async getPopularCourses(): Promise<any | null> {
    const data = await this.client.get('course:popular');
    return data ? JSON.parse(data) : null;
  }

  async setPopularCourses(data: any, ttl = 600): Promise<void> {
    await this.client.setex('course:popular', ttl, JSON.stringify(data));
  }

  // Single course cache
  async getCourseCache(id: string): Promise<any | null> {
    const data = await this.client.get(`course:detail:${id}`);
    return data ? JSON.parse(data) : null;
  }

  async setCourseCache(id: string, data: any, ttl = 300): Promise<void> {
    await this.client.setex(`course:detail:${id}`, ttl, JSON.stringify(data));
  }

  async invalidateCourseCache(id: string): Promise<void> {
    await this.client.del(`course:detail:${id}`);
  }
}
