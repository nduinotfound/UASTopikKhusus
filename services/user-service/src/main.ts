import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('UserService');
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/users');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const config = new DocumentBuilder()
    .setTitle('SmartLearn User Service')
    .setDescription('Learner & Instructor profile management')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  SwaggerModule.setup('api/users/docs', app, SwaggerModule.createDocument(app, config));

  const port = process.env.PORT || 4002;
  await app.listen(port);
  logger.log(`User Service running on port ${port}`);
}

bootstrap();
