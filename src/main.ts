import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { envs } from './config';
import { Logger, RequestMethod, ValidationPipe } from '@nestjs/common';
import { RpcCustomExceptionFilter } from './common';

async function bootstrap() {
  // Creating a logger instance to log messages related to the main application
  const logger = new Logger('Client-Gateway-Main');

  const app = await NestFactory.create(AppModule, {
    rawBody: true, // Enable raw body parsing for Stripe webhook verification
  });

  // Setting a global prefix for all routes in the application, except for the health-check route.
  // Health-check route is excluded from the global prefix to allow external services to check
  // the health of the application in deployment environments without needing to know the global prefix.
  app.setGlobalPrefix('api', {
    exclude: [
      {
        path: '',
        method: RequestMethod.GET,
      },
    ],
  });

  // Setting up global validation pipes to automatically validate incoming requests based on DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Setting up a global exception filter to handle exceptions thrown by microservices.
  // Global exception filters allow you to catch and handle exceptions in a centralized manner,
  // providing a consistent error response format across the application.
  app.useGlobalFilters(new RpcCustomExceptionFilter());

  await app.listen(envs.port);

  logger.log('Health-check endpoint is available');

  logger.log(`Gateway is running on port ${envs.port}`);
}
void bootstrap();
