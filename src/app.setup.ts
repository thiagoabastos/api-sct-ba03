import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { PermissaoGuard } from './common/guards/permissao.guard';
import { SanitizePipe } from './common/pipes/sanitize.pipe';

export function configureApp(app: INestApplication): void {
  const corsOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
    : ['http://localhost:5173'];

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  const reflector = app.get(Reflector);
  app.useGlobalPipes(new SanitizePipe());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalGuards(
    new JwtAuthGuard(reflector),
    new PermissaoGuard(reflector),
  );
  app.setGlobalPrefix('api');
}
