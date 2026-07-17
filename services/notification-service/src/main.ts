import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('NotificationService');
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.setGlobalPrefix('api/notifications');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('SmartLearn Notification Service')
    .setDescription('Email notifications, in-app alerts, contact form')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/notifications/docs', app, document);

  const port = process.env.PORT || 4008;
  await app.listen(port);
  logger.log(`Notification Service running on port ${port}`);
  logger.log(`Swagger docs: http://localhost:${port}/api/notifications/docs`);
}

bootstrap();
