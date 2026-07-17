import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('EnrollmentService');
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/enrollments');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const config = new DocumentBuilder().setTitle('SmartLearn Enrollment Service').setVersion('1.0').addBearerAuth().build();
  SwaggerModule.setup('api/enrollments/docs', app, SwaggerModule.createDocument(app, config));
  const port = process.env.PORT || 4004;
  await app.listen(port);
  logger.log(`Enrollment Service running on port ${port}`);
}
bootstrap();
