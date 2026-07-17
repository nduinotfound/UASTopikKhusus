import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('CourseService');
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/courses');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const config = new DocumentBuilder()
    .setTitle('SmartLearn Course Service')
    .setDescription('Course catalog, modules, and lessons management')
    .setVersion('1.0').addBearerAuth().build();
  SwaggerModule.setup('api/courses/docs', app, SwaggerModule.createDocument(app, config));

  const port = process.env.PORT || 4003;
  await app.listen(port);
  logger.log(`Course Service running on port ${port}`);
}
bootstrap();
