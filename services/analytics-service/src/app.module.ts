import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './controllers/analytics.controller';
import { AnalyticsService } from './services/analytics.service';
import { RedisService } from './services/redis.service';
import { RabbitMQService } from './services/rabbitmq.service';
import { AnalyticsRepository } from './repositories/analytics.repository';
import { CourseAnalytics, LearnerAnalytics, PlatformEvent } from './entities/analytics.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        entities: [CourseAnalytics, LearnerAnalytics, PlatformEvent],
        synchronize: config.get('NODE_ENV') !== 'production',
        logging: config.get('NODE_ENV') === 'development',
      }),
    }),
    TypeOrmModule.forFeature([CourseAnalytics, LearnerAnalytics, PlatformEvent]),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService, RedisService, RabbitMQService, AnalyticsRepository],
})
export class AppModule {}
