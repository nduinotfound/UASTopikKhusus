import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ContactMessage } from './entities/contact-message.entity';
import { Notification } from './entities/notification.entity';
import { ContactController } from './controllers/contact.controller';
import { NotificationController } from './controllers/notification.controller';
import { ContactService } from './services/contact.service';
import { NotificationService } from './services/notification.service';
import { RabbitMQService } from './services/rabbitmq.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get<string>('DATABASE_URL'),
        entities: [ContactMessage, Notification],
        synchronize: configService.get('NODE_ENV') !== 'production',
        logging: configService.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([ContactMessage, Notification]),
  ],
  controllers: [ContactController, NotificationController],
  providers: [ContactService, NotificationService, RabbitMQService],
})
export class AppModule {}
