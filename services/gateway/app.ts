import 'reflect-metadata';
import { Module, type INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import { openApi } from './openapi.js';

@Module({})
class GatewayModule {}

export async function createGateway(): Promise<INestApplication> {
  const app = await NestFactory.create(GatewayModule, { logger: false });

  SwaggerModule.setup('docs', app, openApi, {
    jsonDocumentUrl: 'openapi.json',
    raw: ['json'],
    swaggerOptions: { showExtensions: true, supportedSubmitMethods: [] },
  });

  return app;
}
