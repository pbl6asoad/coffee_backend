import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';

@Module({ imports: [JwtModule.register({})] })
class AuthModule {}

const app = await NestFactory.createApplicationContext(AuthModule, { logger: false });
await app.close();
process.stdout.write('Каркас Auth загружен. Ключи JWT, OTP и сессии подключаются на втором этапе.\n');
