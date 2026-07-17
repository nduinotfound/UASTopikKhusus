import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssessmentController } from './controllers/assessment.controller';
import { AssessmentService } from './services/assessment.service';
import { AssessmentRepository } from './repositories/assessment.repository';
import { Assessment, Submission } from './entities/assessment.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule], inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres', url: config.get<string>('DATABASE_URL'),
        entities: [Assessment, Submission], synchronize: config.get('NODE_ENV') !== 'production',
      }),
    }),
    TypeOrmModule.forFeature([Assessment, Submission]),
  ],
  controllers: [AssessmentController],
  providers: [AssessmentService, AssessmentRepository],
})
export class AppModule {}
