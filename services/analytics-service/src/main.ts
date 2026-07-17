import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('AnalyticsService');
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.setGlobalPrefix('api/analytics');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('SmartLearn Analytics Service')
    .setDescription('Learner progress, course performance dashboards')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/analytics/docs', app, document);

  const port = process.env.PORT || 4009;
  await app.listen(port);
  logger.log(`Analytics Service running on port ${port}`);
  logger.log(`Swagger docs: http://localhost:${port}/api/analytics/docs`);
}

bootstrap();
