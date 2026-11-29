import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CafeService } from './cafe.service.js';
import { CafesController } from './cafes.controller.js';
import { Cafe } from './cafe.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Cafe])],
  providers: [CafeService],
  controllers: [CafesController],
})
export class CafesModule {}