import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true }),
  );
  app.enableCors();
  await app.listen(process.env.PORT ?? 3000);

  console.log(
    `\nApp listening on port ${process.env.APP_HOST_PORT}`,
  );
}
bootstrap();
