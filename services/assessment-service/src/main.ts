import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/assessments');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const config = new DocumentBuilder().setTitle('SmartLearn Assessment Service').setVersion('1.0').addBearerAuth().build();
  SwaggerModule.setup('api/assessments/docs', app, SwaggerModule.createDocument(app, config));
  const port = process.env.PORT || 4005;
  await app.listen(port);
  new Logger('AssessmentService').log(`Assessment Service running on port ${port}`);
}
bootstrap();
